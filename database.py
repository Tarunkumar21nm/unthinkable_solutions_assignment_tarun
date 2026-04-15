"""
database.py - SQLite database module for storing symptom check history.
Uses Python's built-in sqlite3 module (no extra dependencies).
"""

import sqlite3
import json
from datetime import datetime

DB_NAME = "symptom_checker.db"


def get_connection():
    """Create and return a database connection with row factory."""
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database schema. Creates the queries table if it doesn't exist."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS queries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symptoms TEXT NOT NULL,
            response TEXT NOT NULL,
            conditions TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


def save_query(symptoms, response, conditions):
    """
    Save a symptom check query and its response to the database.

    Args:
        symptoms (str): The user's symptom description.
        response (str): The full LLM response text.
        conditions (list): List of probable conditions identified.
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO queries (symptoms, response, conditions, timestamp) VALUES (?, ?, ?, ?)",
        (symptoms, response, json.dumps(conditions), datetime.now().isoformat())
    )
    conn.commit()
    conn.close()


def get_history(limit=20):
    """
    Retrieve recent symptom check history.

    Args:
        limit (int): Maximum number of records to return (default 20).

    Returns:
        list: List of dictionaries containing query history.
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, symptoms, response, conditions, timestamp FROM queries ORDER BY timestamp DESC LIMIT ?",
        (limit,)
    )
    rows = cursor.fetchall()
    conn.close()

    history = []
    for row in rows:
        history.append({
            "id": row["id"],
            "symptoms": row["symptoms"],
            "response": row["response"],
            "conditions": json.loads(row["conditions"]) if row["conditions"] else [],
            "timestamp": row["timestamp"]
        })
    return history


def delete_history_item(query_id):
    """
    Delete a specific history item by ID.

    Args:
        query_id (int): The ID of the query to delete.

    Returns:
        bool: True if a row was deleted, False otherwise.
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM queries WHERE id = ?", (query_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def clear_history():
    """Delete all history records."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM queries")
    conn.commit()
    conn.close()
