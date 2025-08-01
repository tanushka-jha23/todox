import jwt
import hmac
import hashlib
from datetime import datetime, timezone, timedelta


def generate_jwt(username, rsa_private_key):
    payload = {
        'sub': username,
        'exp': datetime.now(timezone.utc) + timedelta(weeks=1),
    }

    token = jwt.encode(payload, rsa_private_key, 'RS256')
    return token


def generate_password_hash(password, secret_key):
    return hmac.new(
        secret_key.encode('utf-8'),
        password.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()


def is_valid_password(password, valid_password, secret_key):
    hashed_password = hmac.new(
        secret_key.encode('utf-8'),
        password.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(valid_password, hashed_password)
