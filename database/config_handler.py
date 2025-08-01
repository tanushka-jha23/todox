import tomllib

with open('config.toml', 'rb') as f:
    toml = tomllib.load(f)

public_key_path = toml['secrets']['public_key_path']
with open(public_key_path, 'r') as f:
    rsa_public_key = f.read()

frontend_url = toml['cors']['frontend_url']
