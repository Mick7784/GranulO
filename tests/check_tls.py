"""Vérifie les identités locales dans des dossiers éphémères, sans toucher à la confiance du PC."""

from pathlib import Path
import sys
from tempfile import TemporaryDirectory

from tls_fixture import create

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "components/granulo_web"))
from tls import identity
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pwa import prepare_identity
from cryptography import x509
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization
from ipaddress import ip_address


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

with TemporaryDirectory() as first, TemporaryDirectory() as second:
    directory = Path(first)
    issuer = prepare_identity(directory, "192.168.1.42")
    cert, key = identity(directory, "granulo.local")
    leaf = x509.load_pem_x509_certificate(cert[:-1])
    leaf.verify_directly_issued_by(issuer)
    assert ip_address("192.168.1.42") in leaf.extensions.get_extension_for_class(
        x509.SubjectAlternativeName).value.get_values_for_type(x509.IPAddress)
    assert issuer.public_bytes(serialization.Encoding.DER) == (directory / "granulo-ca.crt").read_bytes()
    assert issuer.public_key() != leaf.public_key()
    assert len(list(directory.iterdir())) == 3
    assert prepare_identity(directory) == issuer
    assert identity(directory, "granulo.local") == (cert, key)
    for wrong in ("8.8.8.8", "192.168.1.8"):
        try:
            prepare_identity(directory, wrong)
        except ValueError:
            continue
        raise AssertionError("Adresse incorrecte acceptée")
    assert prepare_identity(Path(second)) != issuer
    (directory / "granulo-ca.crt").write_bytes((Path(second) / "granulo-ca.crt").read_bytes())
    try:
        prepare_identity(directory)
    except (InvalidSignature, ValueError):
        pass
    else:
        raise AssertionError("Autorité incompatible acceptée")
