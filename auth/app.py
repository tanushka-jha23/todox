from flask import Flask, request
from flask_cors import CORS
import config_handler
import auth_database
import security_utils

app = Flask(__name__)
CORS(app, origins=[config_handler.cors_frontend_url,])


@app.route('/signup', methods=['POST'])
def signup():
    credentials = request.json
    username = credentials.get('username')
    password = credentials.get('password')

    if auth_database.user_exists(username):
        return {"message": "username already exists"}, 409

    hashed_password = security_utils.generate_password_hash(
        password,
        config_handler.auth_secret_password_key
    )
    auth_database.set_credentials(username, hashed_password)
    return {"message": "user created"}, 200


@app.route('/login', methods=['POST'])
def login():
    credentials = request.json
    username = credentials.get('username')
    password = credentials.get('password')

    if auth_database.user_exists(username):
        is_valid_password = security_utils.is_valid_password(
            password,
            auth_database.valid_password(username),
            config_handler.auth_secret_password_key
        )

        if is_valid_password:
            token = security_utils.generate_jwt(
                username,
                config_handler.auth_rsa_private_key,
            )
            return {"access_token": token}, 200

    return {'message': 'username and/or password incorrect'}, 401


@app.teardown_appcontext
def teardown(exception):
    auth_database.close_connection(exception)


def initialize():
    auth_database.init_database_schema(app)
    app.run(host='0.0.0.0', port='12171')


if __name__ == "__main__":
    initialize()
