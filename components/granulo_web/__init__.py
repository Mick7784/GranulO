"""Build the two offline pages. No generic ESPHome REST, SSE or browser OTA."""
import base64
import gzip
import hashlib
from pathlib import Path
import re

import esphome.codegen as cg
import esphome.config_validation as cv
import esphome.final_validate as fv
from esphome.components import binary_sensor, number, sensor, text_sensor, web_server_base
from esphome.const import CONF_ID
from esphome.core import CORE

DEPENDENCIES = ["wifi"]
AUTO_LOAD = ["web_server_base", "json"]
CONFLICTS_WITH = ["web_server", "captive_portal"]
Granulo = cg.esphome_ns.namespace("granulo_web").class_("Granulo", cg.Component)


def validate(config):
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
        cv.Required("admin_user"): username,
        cv.Required("admin_password"): cv.sensitive(password),
        cv.Required("viewer_user"): username,
        cv.Required("viewer_password"): cv.sensitive(password),
        cv.Required("ap_password"): cv.sensitive(password),
        cv.Required("settings"): group(number.Number, 5),
        cv.Required("readings"): group(sensor.Sensor, 6),
        cv.Required("texts"): group(text_sensor.TextSensor, 4),
        cv.Required("health"): cv.use_id(binary_sensor.BinarySensor),
    }).extend(cv.COMPONENT_SCHEMA),
    cv.only_on_esp32,
    validate,
)


def page(path, dashboard):
    source = path.read_text(encoding="utf-8")
    if dashboard:
        source = '<!doctype html><html lang="fr"><meta charset="utf-8"><title>GranulO</title><body><script>' + source + '</script></body></html>'
    script = source.split("<script>")[1].split("</script>")[0]
    digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    policy = ("default-src 'none'; script-src 'sha256-" + digest +
              "'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; "
              "frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    data = gzip.compress(source.encode(), mtime=0)
    return cg.shared_progmem_array("granulo_page", cg.uint8, list(data)), len(data), policy


async def to_code(config):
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
    cg.add(var.credentials(config["hostname"] + ".local", config["admin_user"],
                           config["admin_password"], config["viewer_user"], config["viewer_password"],
                           config["ap_password"]))
    for key in ("settings", "readings", "texts"):
        for index, entity in enumerate(config[key]):
            cg.add(var.bind_entity(index, await cg.get_variable(entity)))
    cg.add(var.health(await cg.get_variable(config["health"])))
    cg.add(var.page(0, *page(Path(CORE.relative_config_path("pellet.js")), True)))
    cg.add(var.page(1, *page(Path(__file__).with_name("wifi.html"), False)))
