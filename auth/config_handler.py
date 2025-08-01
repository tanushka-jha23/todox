import tomllib

with open('config.toml', 'rb') as f:
    toml = tomllib.load(f)

private_key_path = toml['secrets']['auth_rsa_private_key']
with open(private_key_path, 'r') as f:
    auth_rsa_private_key = f.read()

secret_password_key_path = toml['secrets']['secret_password_key']
with open(secret_password_key_path, 'r') as f:
    auth_secret_password_key = f.read()

cors_frontend_url = toml['cors']['frontend']
