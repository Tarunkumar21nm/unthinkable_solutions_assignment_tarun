# Healthcare Symptom Checker 🏥

An AI-powered educational tool that analyzes user-reported symptoms and provides information about possible health conditions and recommended next steps. Built with Flask and Llama 3.3 70B via Groq.

> ⚠️ **Medical Disclaimer**: This tool is for **educational purposes only**. It does not provide medical diagnoses or treatment plans. Always consult a qualified healthcare professional for medical advice.

---

## Features

- **AI Symptom Analysis** — Describe symptoms in natural language and receive structured analysis powered by Llama 3.3 70B LLM
- **Probable Condition Matching** — Identifies possible conditions with likelihood indicators and explanations for why they match
- **Emergency Detection** — Automatically flags symptoms that may require urgent medical attention
- **Safety Disclaimers** — Built-in educational disclaimers at every level (UI, API prompt, LLM response)
- **Query History** — SQLite-backed history of all symptom checks with full CRUD operations
- **Quick Symptom Tags** — One-click symptom entry for common symptoms
- **Responsive UI** — Modern dark-themed interface that works on desktop and mobile

---

## Tech Stack

| Layer       | Technology                  | Purpose                          |
|-------------|-----------------------------|----------------------------------|
| Backend     | Flask (Python)              | REST API & template rendering    |
| LLM         | Llama 3.3 70B (Groq)        | Symptom reasoning & analysis     |
| Database    | SQLite3 (built-in)          | Query history storage            |
| Frontend    | HTML / CSS / JavaScript     | User interface (no frameworks)   |
| HTTP Client | urllib (built-in)           | Direct REST API calls            |

**Only 1 external dependency**: `Flask`. The Groq API is called directly via Python's built-in `urllib` module. Database uses built-in `sqlite3`.

---

## Project Structure

```
├── app.py                 # Main Flask application with API routes
├── llm_service.py         # LLM integration (Groq API + prompt engineering)
├── database.py            # SQLite database operations
├── requirements.txt       # Minimal dependencies
├── .gitignore             # Git ignore rules
├── README.md              # Documentation
├── static/
│   ├── style.css          # Design system & styling
│   └── script.js          # Frontend logic & DOM manipulation
└── templates/
    └── index.html         # Main HTML template
```

---

## Setup & Installation

### Prerequisites

- Python 3.9 or higher
- A Groq API key ([Get one free here](https://console.groq.com/keys))

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd unthinkable_solutions_assignment_tarun
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set your Groq API key**
   
   Create a `.env` file in the project root:
   ```
   GROQ_API_KEY=your-api-key-here
   ```
   
   Or set it as an environment variable:
   ```bash
   # Windows (PowerShell)
   $env:GROQ_API_KEY="your-api-key-here"
   
   # Windows (CMD)
   set GROQ_API_KEY=your-api-key-here
   
   # macOS/Linux
   export GROQ_API_KEY="your-api-key-here"
   ```

5. **Run the application**
   ```bash
   python app.py
   ```

6. **Open in browser**
   ```
   http://localhost:5000
   ```

---

## API Endpoints

### `POST /api/analyze`
Analyze symptoms using the LLM.

**Request:**
```json
{
    "symptoms": "persistent headache for 3 days with mild fever and body aches"
}
```

**Response:**
```json
{
    "disclaimer": "This information is for educational purposes only...",
    "emergency": false,
    "conditions": [
        {
            "name": "Viral Infection (e.g., Flu)",
            "likelihood": "Possible",
            "description": "A common viral illness...",
            "common_symptoms": ["headache", "fever", "body aches"],
            "why_it_matches": "Your combination of headache, fever, and body aches..."
        }
    ],
    "recommendations": [
        "Rest and stay hydrated",
        "Monitor your temperature regularly",
        "Consult a healthcare provider if symptoms persist beyond 5 days"
    ],
    "when_to_seek_help": "Seek immediate medical help if...",
    "general_advice": "Maintain adequate rest and hydration..."
}
```

### `GET /api/history`
Retrieve symptom check history.

**Query Parameters:** `limit` (optional, default: 20)

### `DELETE /api/history/<id>`
Delete a specific history item.

### `DELETE /api/history/clear`
Clear all history.

---

## LLM Prompt Engineering

The system uses a carefully crafted prompt that ensures:

1. **Educational framing** — All responses are framed as educational information, not diagnoses
2. **Emergency detection** — The LLM is instructed to flag potentially life-threatening symptoms
3. **Structured output** — Responses follow a strict JSON schema for consistent frontend rendering
4. **Safety guardrails** — Multiple layers of disclaimers are enforced in the system prompt
5. **Reasoning transparency** — Each condition includes a "why it matches" explanation

---

## Safety & Disclaimers

Safety is built into every layer:

- **Frontend**: Persistent disclaimer banner, footer disclaimer, result-level disclaimers
- **API**: Input validation and error handling
- **LLM Prompt**: System instructions requiring educational framing and professional referrals
- **Response**: Each analysis includes a disclaimer, emergency flag, and "when to seek help" guidance

---

## Screenshots

The application features a modern dark-themed UI with:
- Gradient accents and glassmorphism effects
- Animated background and micro-interactions
- Responsive design for all screen sizes
- Condition cards with color-coded likelihood badges
- Quick-add symptom tags for fast input

---

## Evaluation Checklist

| Criteria                  | Implementation                                      |
|---------------------------|-----------------------------------------------------|
| **Correctness**           | Structured LLM output with JSON schema validation   |
| **LLM Reasoning Quality** | Detailed system prompt with reasoning requirements  |
| **Safety Disclaimers**    | Multi-layer disclaimers (UI, API, LLM, response)    |
| **Code Design**           | Modular architecture (app, LLM service, database)   |
| **Minimal Dependencies**  | Only Flask (Groq via built-in urllib)                 |
| **Clean Submission**      | No node_modules, .env, build artifacts, or IDE files |

---

## License

This project is built for educational and assignment purposes.
