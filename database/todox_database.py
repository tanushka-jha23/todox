import sqlite3
from flask import g

DATABASE_PATH = './todo.db'


def database():
    database = getattr(g, '_database', None)
    if database is None:
        database = g._database = sqlite3.connect(DATABASE_PATH)
    return database


def init_database_schema(app):
    with app.app_context():
        with app.open_resource('schema.sql', 'r') as f:
            database().cursor().executescript(f.read())
        database().commit()


def close_connection(exception):
    database = getattr(g, '_database', None)
    if database is not None:
        database.close()


def status_desc():
    stati = database().cursor().execute('select * from status_desc').fetchall()
    return {k: v for (v, k) in stati}


def list_task_status(username):
    tasks = database().cursor().execute(
            'select task, status from task_status where username = ?',
            (username,)
            ).fetchall()
    return {k: v for (k, v) in tasks}


def set_task_status(task, username, status):
    status = status_desc()[status]
    task_exists = database().cursor().execute(
        'select * from task_status where task = ? and username = ?',
        (task, username)
    ).fetchone()
    if task_exists:
        database().cursor().execute(
            '''
            update task_status
            set status = ?
            where task = ? and username = ?
            ''',
            (status, task, username)
        )
    else:
        database().cursor().execute(
            'insert into task_status values(?, ?, ?)',
            (task, username, status)
        )
    database().commit()
