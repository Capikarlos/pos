import psycopg2
from psycopg2.extras import RealDictCursor

DB_CONFIG = {
    "dbname": "pos",
    "user": "carloslopez",
    "password": "",
    "host": "localhost",
    "port": "5432",
}

def get_db_connection():
    """
    Crea una conexión a la base de datos.
    Usamos RealDictCursor para que SQL nos devuelva diccionarios de Python (JSON)
    """
    try:
        conn = psycopg2.connect(**DB_CONFIG, cursor_factory=RealDictCursor)
        return conn
    except Exception as e:
        print(f"Error al conectar a la base de datos: {e}")
        raise e
