import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "student_erp.db"


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection
