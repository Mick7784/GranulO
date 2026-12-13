"""Check the capabilities compiled into the ESPHome build, without reading secrets."""

from pathlib import Path
import sys

profile, path, *options = sys.argv[1:]
if not __debug__:
    raise SystemExit("Vérifications désactivées par l'optimisation Python")
assert profile in ("autonome.yaml", "pellet-level.yaml")
flags = {line.split()[1] for line in Path(path).read_text(encoding="utf-8").splitlines()
         if line.startswith("#define ")}
assert {"USE_WIFI_AP", "USE_WEBSERVER_AUTH_DIGEST"} <= flags
if options:
    assert options in (["http"], ["https"], ["public"])
    assert ("GRANULO_HTTPS" in flags) == (options == ["https"])
    assert ("GRANULO_PUBLIC" in flags) == (options == ["public"])
if options == ["public"]:
    assert "USE_LOGGER_UART_SELECTION_USB_SERIAL_JTAG" in flags
    assert not flags.intersection({"USE_OTA_ENCRYPTION_PROVISIONED", "USE_OTA_PASSWORD", "USE_API_PLAINTEXT"})
    main = (Path(path).parents[2] / "main.cpp").read_text(encoding="utf-8")
    init = "granulo_web::init_device();"
    assert main.count(init) == main.count("->set_ap(") == 1
    assert main.index("->set_ap(") < main.index(init) < main.index("App.setup();")
    assert main.count("->device_credentials(") == 1
    assert all(s not in main for s in ("->credentials(", ".set_password(", "->add_sta(", "granulo_key", "!secret"))
    if profile == "pellet-level.yaml":
        setter = "->set_noise_psk(granulo_web::device_psk());"
        assert main.count("->set_noise_psk(") == main.count(setter) == 2
        assert main.index(init) < main.index(setter) < main.index("->should_enter_safe_mode(")
        assert main.index("->should_enter_safe_mode(") < main.rindex(setter) < main.index("App.setup();")
assert not flags.intersection({"USE_WEBSERVER", "USE_CAPTIVE_PORTAL", "USE_WEBSERVER_OTA"})
if profile == "autonome.yaml":
    assert not flags.intersection({"USE_API", "USE_API_NOISE", "USE_OTA"})
else:
    assert {"USE_OTA", "USE_OTA_ENCRYPTION", "USE_OTA_ENCRYPTION_REQUIRED", "USE_API",
            "USE_API_NOISE", "USE_API_NOISE_PSK_FROM_YAML"} <= flags
    assert "USE_API_PLAINTEXT" not in flags
print("Profil vérifié", profile)
