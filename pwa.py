"""Identité TLS locale d’une seule carte. Aucune modification du magasin de confiance."""
from datetime import datetime, timedelta, timezone
from ipaddress import IPv4Address, IPv4Network
import os
from pathlib import Path
import sys

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

HOST = "granulo.local"
RESCUE = IPv4Address("192.168.4.1")


def prepare_identity(directory, ip=None):
    names = [x509.DNSName(HOST), x509.IPAddress(RESCUE)]
    if ip:
        address = IPv4Address(ip)
        if not any(address in IPv4Network(net) for net in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")):
            raise ValueError("Utilisez une adresse IPv4 privée réservée à la carte.")
        names.append(x509.IPAddress(address))
    root, cert, key = (directory / name for name in ("granulo-ca.crt", "granulo.pem", "granulo-key.pem"))
    now = datetime.now(timezone.utc)
    if any(os.path.lexists(file) for file in (root, cert, key)):
        if not all(file.is_file() and not file.is_symlink() for file in (root, cert, key)):
            raise ValueError("Identité incomplète ou personnelle. Utilisez --https pour vos propres PEM "
                             "ou préparez --pwa dans une nouvelle extraction.")
        ca = x509.load_der_x509_certificate(root.read_bytes())
        leaf = x509.load_pem_x509_certificate(cert.read_bytes())
        leaf.verify_directly_issued_by(ca)
        if not ca.not_valid_before_utc <= now < ca.not_valid_after_utc:
            raise ValueError("Autorité expirée ou horloge incorrecte.")
        if not set(names).issubset(leaf.extensions.get_extension_for_class(x509.SubjectAlternativeName).value):
            raise ValueError("Adresse absente du certificat. Préparez une nouvelle identité dans un autre dossier.")
        return ca

    def builder(subject, public_key, days):
        return (x509.CertificateBuilder().subject_name(subject).issuer_name(issuer)
                .serial_number(x509.random_serial_number()).public_key(public_key)
                .not_valid_before(now - timedelta(minutes=5)).not_valid_after(now + timedelta(days=days))
                .add_extension(x509.SubjectKeyIdentifier.from_public_key(public_key), critical=False)
                .add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(signer.public_key()), critical=False))

    # La clé de signature ne quitte pas ce processus. Renouveler exige une nouvelle autorité.
    signer = ec.generate_private_key(ec.SECP256R1())
    server = ec.generate_private_key(ec.SECP256R1())
    issuer = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "GranulO " + os.urandom(4).hex())])
    ca = (builder(issuer, signer.public_key(), 366)
          .add_extension(x509.BasicConstraints(ca=True, path_length=0), critical=True)
          .add_extension(x509.KeyUsage(False, False, False, False, False, True, True, False, False), critical=True)
          .sign(signer, hashes.SHA256()))
    subject = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, HOST)])
    leaf = (builder(subject, server.public_key(), 365)
            .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
            .add_extension(x509.KeyUsage(True, False, False, False, False, False, False, False, False), critical=True)
            .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
            .add_extension(x509.SubjectAlternativeName(names), critical=False)
            .sign(signer, hashes.SHA256()))
    pem = serialization.Encoding.PEM
    flags = os.O_CREAT | os.O_EXCL | os.O_WRONLY | getattr(os, "O_BINARY", 0)
    with os.fdopen(os.open(key, flags, 0o600), "wb") as stream:
        stream.write(server.private_bytes(pem, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    with cert.open("xb") as stream:
        stream.write(leaf.public_bytes(pem))
    with root.open("xb") as stream:
        stream.write(ca.public_bytes(serialization.Encoding.DER))
    return ca


if __name__ == "__main__":
    from cryptography.exceptions import InvalidSignature
    directory = Path(__file__).resolve().parent
    sys.path.insert(0, str(directory / "components/granulo_web"))
    from tls import identity
    try:
        authority = prepare_identity(directory, *sys.argv[1:])
        identity(directory, HOST)
    except (OSError, ValueError, InvalidSignature, x509.ExtensionNotFound) as error:
        sys.exit(f"Identité PWA invalide. Vérifiez les trois fichiers ou utilisez un dossier neuf. {error}")
    print("Transférez uniquement granulo-ca.crt sur votre téléphone de confiance.")
    print("SHA-256", authority.fingerprint(hashes.SHA256()).hex(":"))
    print("Avant le flash, installez cette autorité locale sur le téléphone. Voir docs/mobile.md.")
    print("Gardez les deux fichiers PEM et le programme compilé privés.")
