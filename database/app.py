from flask import Flask, request, g
from markupsafe import escape
from flask_cors import CORS
import functools
import jwt
import config_handler
import todox_database

app = Flask(__name__)
CORS(app, origins=[config_handler.frontend_url,])


def authenticate(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        _, token = request.headers.get('Authorization').split()
        try:
            g.payload = jwt.decode(
                token,
                config_handler.rsa_public_key,
                algorithms=['RS256']
            )
            return fn(*args, **kwargs)
        except jwt.ExpiredSignatureError:
            return {'message': 'access token has expired'}, 401
        except jwt.InvalidTokenError:
            return {'message': 'invalid access token'}, 401

    return wrapper


@app.route('/verify', methods=['GET'])
@authenticate
def verify():
    return {'message': 'token verified successfully'}, 200


@app.route('/task/add', methods=['POST'])
@authenticate
def add_pending_task():
    data = request.json
    task = data.get('task')
    username = g.payload.get('sub')
    todox_database.set_task_status(task, username, 'pending')
    return {}, 200


@app.route('/task/list', methods=['GET'])
@authenticate
def list_task_status():
    username = g.payload.get('sub')
    return todox_database.list_task_status(username), 200


@app.route('/task/set/<status>', methods=['POST'])
@authenticate
def set_task_status(status):
    data = request.json
    task = data.get('task')
    username = g.payload.get('sub')
    todox_database.set_task_status(task, username, escape(status))
    return {}, 200


@app.teardown_appcontext
def teardown(exception):
    todox_database.close_connection(exception)


def initialize():
    todox_database.init_database_schema(app)
    app.run(host='0.0.0.0', port='12172')


if __name__ == "__main__":
    initialize()
