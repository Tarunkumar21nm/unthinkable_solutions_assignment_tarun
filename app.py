"""
app.py - Main Flask application for the Healthcare Symptom Checker.
Provides REST API endpoints and serves the frontend interface.
"""

import os
from flask import Flask, request, jsonify, render_template
from database import init_db, save_query, get_history, delete_history_item, clear_history
from llm_service import analyze_symptoms, get_conditions_list

app = Flask(__name__)


# ---------- Frontend Route ----------

@app.route("/")
def index():
    """Serve the main frontend interface."""
    return render_template("index.html")


# ---------- API Routes ----------

@app.route("/api/analyze", methods=["POST"])
def api_analyze():
    """
    Analyze symptoms using the LLM.

    Expects JSON body: { "symptoms": "description of symptoms" }
    Returns JSON with conditions, recommendations, and disclaimers.
    """
    data = request.get_json()

    if not data or not data.get("symptoms", "").strip():
        return jsonify({"error": True, "message": "Please provide a description of your symptoms."}), 400

    symptoms = data["symptoms"].strip()

    # Validate minimum input length
    if len(symptoms) < 10:
        return jsonify({
            "error": True,
            "message": "Please provide a more detailed description of your symptoms (at least 10 characters)."
        }), 400

    # Analyze symptoms with LLM
    result = analyze_symptoms(symptoms)

    # Check for LLM errors
    if result.get("error"):
        return jsonify(result), 500

    # Save to database for history
    conditions = get_conditions_list(result)
    save_query(symptoms, str(result), conditions)

    return jsonify(result)


@app.route("/api/history", methods=["GET"])
def api_history():
    """Retrieve symptom check history."""
    limit = request.args.get("limit", 20, type=int)
    history = get_history(limit=limit)
    return jsonify({"history": history})


@app.route("/api/history/<int:query_id>", methods=["DELETE"])
def api_delete_history(query_id):
    """Delete a specific history item."""
    deleted = delete_history_item(query_id)
    if deleted:
        return jsonify({"message": "History item deleted."})
    return jsonify({"error": True, "message": "Item not found."}), 404


@app.route("/api/history/clear", methods=["DELETE"])
def api_clear_history():
    """Clear all history."""
    clear_history()
    return jsonify({"message": "All history cleared."})


# ---------- Application Entry Point ----------

if __name__ == "__main__":
    # Initialize database on startup
    init_db()

    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "true").lower() == "true"

    print(f"\n  Healthcare Symptom Checker")
    print(f"  Running at: http://localhost:{port}")
    print(f"  Debug mode: {debug}\n")

    app.run(host="0.0.0.0", port=port, debug=debug)
