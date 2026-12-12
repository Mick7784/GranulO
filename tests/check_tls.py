"""Vérifie les identités locales dans des dossiers éphémères, sans toucher à la confiance du PC."""

from pathlib import Path
import sys
from tempfile import TemporaryDirectory

from tls_fixture import create

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "components/granulo_web"))
from tls import identity


def refuse(directory, hostname, message):
    try:
        identity(directory, hostname)
    except ValueError as exc:
        assert message in str(exc), exc
        return
    raise AssertionError("Une identité incorrecte a été acceptée.")


with TemporaryDirectory() as first, TemporaryDirectory() as second:
    directory = Path(first)
    refuse(directory, "granulo.local", "granulo.pem")
    create(directory)
    cert, key = identity(directory, "granulo.local")
    assert cert.endswith(b"\0") and key.endswith(b"\0")
    refuse(directory, "autre.local", "doit couvrir")
    create(Path(second))
    (directory / "granulo-key.pem").write_bytes((Path(second) / "granulo-key.pem").read_bytes())
    refuse(directory, "granulo.local", "ne correspond pas")
