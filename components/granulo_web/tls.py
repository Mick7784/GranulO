"""Vérifications locales avant d’embarquer l’identité HTTPS d’une carte."""

from datetime import datetime, timezone
from ipaddress import ip_address

from cryptography import x509
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import ExtendedKeyUsageOID


def identity(directory, host):
    try:
        chain = x509.load_pem_x509_certificates((directory / "granulo.pem").read_bytes())
        key = serialization.load_pem_private_key((directory / "granulo-key.pem").read_bytes(), None)
    except (OSError, ValueError, TypeError):
        raise ValueError("Vérifiez granulo.pem et granulo-key.pem (PEM non chiffré).") from None
    cert = chain[0]
    if not isinstance(key, ec.EllipticCurvePrivateKey) or not isinstance(key.curve, ec.SECP256R1):
        raise ValueError("Utilisez une clé EC P-256 propre à la carte.")
    if key.public_key() != cert.public_key():
        raise ValueError("La clé ne correspond pas au certificat de la carte.")
    now = datetime.now(timezone.utc)
    if any(not (c.not_valid_before_utc <= now < c.not_valid_after_utc) for c in chain):
        raise ValueError("Vérifiez la période de validité des certificats et l’horloge du PC.")
    try:
        names = cert.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
        if host not in names.get_values_for_type(x509.DNSName) or (
            ip_address("192.168.4.1") not in names.get_values_for_type(x509.IPAddress)
        ):
            raise ValueError(f"Le certificat doit couvrir {host} et l’IP de secours 192.168.4.1.")
        if ExtendedKeyUsageOID.SERVER_AUTH not in cert.extensions.get_extension_for_class(x509.ExtendedKeyUsage).value:
            raise ValueError("Le certificat doit autoriser l’usage serveur TLS.")
    except x509.ExtensionNotFound:
        raise ValueError("Certificat serveur incomplet (SAN ou usages absents).") from None
    for extension in cert.extensions:
        value = extension.value
        if ((isinstance(value, x509.BasicConstraints) and value.ca) or
                (isinstance(value, x509.KeyUsage) and value.key_cert_sign)):
            raise ValueError("N’embarquez jamais la clé d’une autorité de certification.")
    pem = serialization.Encoding.PEM
    return (b"".join(c.public_bytes(pem) for c in chain) + b"\0",
            key.private_bytes(pem, serialization.PrivateFormat.TraditionalOpenSSL,
                              serialization.NoEncryption()) + b"\0")
