"""Build the two offline pages. No generic ESPHome REST, SSE or browser OTA."""
import gzip
from pathlib import Path
import re

import esphome.codegen as cg
import esphome.config_validation as cv
import esphome.final_validate as fv
from esphome.components import binary_sensor, number, sensor, text_sensor, web_server_base
from esphome.const import CONF_ID
from esphome.core import CORE, CoroPriority, Define, coroutine_with_priority

from .pages import ASSETS, asset_bytes, build_page

DEPENDENCIES = ["wifi"]
AUTO_LOAD = ["web_server_base", "json"]
CONFLICTS_WITH = ["web_server", "captive_portal"]
Granulo = cg.esphome_ns.namespace("granulo_web").class_("Granulo", cg.Component)
ACCESS = ("admin_user", "admin_password", "viewer_user", "viewer_password", "ap_password")


def validate(config):
    if config["distribution"]:
        if config["https"] or any(k in config for k in ACCESS):
            raise cv.Invalid("Accès embarqués et TLS interdits en distribution.")
        web_server_base.add_httpd_clients(3, "granulo_web")
        return config
    if not all(k in config for k in ACCESS):
        raise cv.Invalid("Les deux comptes et le mot de passe de secours sont obligatoires.")
    if config["https"]:
        from .tls import identity
        try:
            CORE.data["granulo_identity"] = identity(Path(CORE.relative_config_path(".")), config["hostname"] + ".local")
        except ValueError as exc:
            raise cv.Invalid(str(exc)) from None
    if config["admin_user"].lower() == config["viewer_user"].lower():
        raise cv.Invalid("Choisissez deux identifiants distincts.")
    keys = [config[k] for k in ("admin_password", "viewer_password", "ap_password")]
    if len(set(keys)) != 3:
        raise cv.Invalid("Choisissez trois mots de passe distincts pour le Web et le secours.")
    if any(v.startswith("REMPLACER") for v in [*keys, config["admin_user"], config["viewer_user"]]):
        raise cv.Invalid("Remplacez les valeurs d’exemple dans secrets.yaml.")
    web_server_base.add_httpd_clients(3, "granulo_web")
    return config


def username(value):
    if not re.fullmatch(r"[a-zA-Z0-9._-]{1,48}", cv.string_strict(value)):
        raise cv.Invalid("Identifiant invalide (1 à 48 caractères).")
    return value


def check_network(config):
    wifi = fv.full_config.get()["wifi"]
    if config["distribution"]:
        if wifi.get("networks") or "password" in wifi["ap"]:
            raise cv.Invalid("Aucun accès Wi-Fi préconfiguré en distribution.")
        return config
    if wifi["ap"]["password"] != config["ap_password"]:
        raise cv.Invalid("Le mot de passe de secours doit correspondre à celui du point d’accès.")
    for network in wifi.get("networks", []):
        if network.get("password") in (config["admin_password"], config["viewer_password"], config["ap_password"]):
            raise cv.Invalid("Utilisez une clé Wi-Fi différente des mots de passe web et de secours.")
    return config


FINAL_VALIDATE_SCHEMA = check_network


def password(value):
    if not re.fullmatch(r"[ -~]{12,128}", cv.string_strict(value)) or len(value.strip()) < 12:
        raise cv.Invalid("Mot de passe invalide (12 à 128 caractères ASCII imprimables).")
    return value


def group(cls, size):
    return cv.All(cv.ensure_list(cv.use_id(cls)), cv.Length(min=size, max=size))


CONFIG_SCHEMA = cv.All(
    cv.Schema({
        cv.GenerateID(): cv.declare_id(Granulo),
        cv.Required("hostname"): cv.string_strict,
        cv.Optional("https", default=False): cv.boolean,
        cv.Optional("distribution", default=False): cv.boolean,
        cv.Optional("admin_user"): username,
        cv.Optional("admin_password"): cv.sensitive(password),
        cv.Optional("viewer_user"): username,
        cv.Optional("viewer_password"): cv.sensitive(password),
        cv.Optional("ap_password"): cv.sensitive(password),
        cv.Required("settings"): group(number.Number, 5),
        cv.Required("readings"): group(sensor.Sensor, 6),
        cv.Required("texts"): group(text_sensor.TextSensor, 4),
        cv.Required("health"): cv.use_id(binary_sensor.BinarySensor),
    }).extend(cv.COMPONENT_SCHEMA),
    cv.only_on_esp32,
    validate,
)


def page(path, dashboard):
    source, policy = build_page(path, dashboard)
    data = gzip.compress(source.encode(), mtime=0)
    return cg.shared_progmem_array("granulo_page", cg.uint8, list(data)), len(data), policy


@coroutine_with_priority(CoroPriority.LATE)
async def bind_api():
    # ESPHome 2026.11.3 traite une clé absente comme un appairage réseau.
    # Utiliser son mode PSK fixe, avec un pointeur vers la clé propre à la carte.
    # remove() échoue si les conventions de génération d'ESPHome changent.
    server = await cg.get_variable(CORE.config["api"][CONF_ID])
    CORE.defines.remove(Define("USE_API_PLAINTEXT"))
    CORE.defines.remove(Define("USE_OTA_ENCRYPTION_PROVISIONED"))
    cg.add_define("USE_API_NOISE_PSK_FROM_YAML")
    cg.add_define("USE_OTA_ENCRYPTION_REQUIRED")
    cg.add(server.set_noise_psk(cg.RawExpression("granulo_web::device_psk()")))


@coroutine_with_priority(CoroPriority.PREFERENCES)
async def to_code(config):
    if config["distribution"]:
        # Avant le retour anticipé de safe_mode, y compris pour le secours OTA.
        cg.add_define("GRANULO_PUBLIC")
        cg.add(cg.RawExpression("granulo_web::init_device()"))
        if "api" in CORE.config:
            ota, = CORE.config["ota"]
            if ota["platform"] != "esphome" or "password" in ota or "encryption" in ota:
                raise cv.Invalid("OTA de distribution invalide")
            component = await cg.get_variable(ota[CONF_ID])
            cg.add(component.set_noise_psk(cg.RawExpression("granulo_web::device_psk()")))
            CORE.add_job(bind_api)
    CORE.add_job(web_code, config)


async def web_code(config):
    var = cg.new_Pvariable(config[CONF_ID])
    await cg.register_component(var, config)
    if config["https"]:
        from esphome.components import esp32
        esp32.request_tls()
        esp32.require_mbedtls_tls_server()
        esp32.include_builtin_idf_component("esp_https_server")
        esp32.add_idf_sdkconfig_option("CONFIG_ESP_HTTPS_SERVER_ENABLE", True)
        cg.add_define("GRANULO_HTTPS")
        cert, key = CORE.data.pop("granulo_identity")
        cg.add(var.identity(cg.shared_progmem_array("granulo_cert", cg.uint8, list(cert)), len(cert),
                            cg.shared_progmem_array("granulo_key", cg.uint8, list(key)), len(key)))
    cg.add_define("USE_WEBSERVER_AUTH")
    cg.add_define("USE_WEBSERVER_AUTH_DIGEST")
    if config["distribution"]:
        cg.add(var.device_credentials(config["hostname"] + ".local"))
    else:
        cg.add(var.credentials(config["hostname"] + ".local", config["admin_user"],
                               config["admin_password"], config["viewer_user"], config["viewer_password"],
                               config["ap_password"]))
    for key in ("settings", "readings", "texts"):
        for index, entity in enumerate(config[key]):
            cg.add(var.bind_entity(index, await cg.get_variable(entity)))
    cg.add(var.health(await cg.get_variable(config["health"])))
    # Toujours utiliser la jauge de la même révision que le serveur, y compris via Git.
    cg.add(var.page(0, *page(Path(__file__).resolve().parents[2] / "pellet.js", True)))
    cg.add(var.page(1, *page(Path(__file__).with_name("wifi.html"), False)))
    for i, (name, mime) in enumerate(ASSETS):
        data = asset_bytes(name)
        array = cg.shared_progmem_array("granulo_mobile", cg.uint8, list(data))
        cg.add(var.asset(i, "/" + name, mime, array, len(data)))
