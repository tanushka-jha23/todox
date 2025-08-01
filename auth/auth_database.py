import sqlite3
from flask import g

DATABASE_PATH = "./auth.db"


def database():
    database = getattr(g, '_database', None)
    if database is None:
        database = g._database = sqlite3.connect(DATABASE_PATH)
    return database


def init_database_schema(app):
    with app.app_context():
        with app.open_resource('schema.sql', mode='r') as f:
            database().cursor().executescript(f.read())
        database().commit()


def close_connection(exception):
    database = getattr(g, '_database', None)
    if database is not None:
        database.close()


def set_credentials(username, password):
    database()\
        .cursor()\
        .execute('insert into users values(?, ?);', (username, password))

    database().commit()


def user_exists(username):
    user_exists = database() \
        .cursor() \
        .execute(
            'select username from users where username = ?', (username,)
        ) \
        .fetchone()

    return user_exists is not None


def valid_password(username):
    assert user_exists(username)

    valid_password, = database() \
        .cursor() \
        .execute(
            'select password from users where username = ?', (username,)
        ) \
        .fetchone()
    return valid_password
