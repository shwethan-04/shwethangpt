"""
ShwethanGPT - AI Chatbot Backend
=================================
A Flask-based chatbot that answers predefined questions using
keyword matching and fuzzy matching techniques.

Author: Shwethan
Version: 1.0.0
"""

from flask import Flask, request, jsonify, render_template
import json
import os
import re
import time
from difflib import SequenceMatcher

# ─────────────────────────────────────────────
# App Initialization
# ─────────────────────────────────────────────
app = Flask(__name__)

# ─────────────────────────────────────────────
# Load Q&A Data from questions.json
# ─────────────────────────────────────────────
def load_questions():
    """Load predefined Q&A pairs from questions.json"""
    questions_path = os.path.join(os.path.dirname(__file__), 'questions.json')
    try:
        with open(questions_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print("⚠️  questions.json not found! Using empty Q&A set.")
        return {}
    except json.JSONDecodeError as e:
        print(f"⚠️  Error parsing questions.json: {e}")
        return {}

# Load Q&A data at startup
QA_DATA = load_questions()

# ─────────────────────────────────────────────
# NLP Helper Functions
# ─────────────────────────────────────────────
def clean_text(text):
    """Normalize text: lowercase, remove punctuation, strip whitespace"""
    text = text.lower().strip()
    text = re.sub(r'[^\w\s]', '', text)  # Remove punctuation
    text = re.sub(r'\s+', ' ', text)      # Normalize whitespace
    return text

def similarity_score(a, b):
    """Calculate similarity ratio between two strings using SequenceMatcher"""
    return SequenceMatcher(None, a, b).ratio()

def find_best_match(user_input):
    """
    Find the best matching Q&A entry for the user's input.
    
    Strategy:
    1. Exact keyword match (highest priority)
    2. Partial keyword match (keyword is substring of input)
    3. Fuzzy similarity match (fallback)
    
    Returns: (answer, confidence_score) or (None, 0)
    """
    cleaned_input = clean_text(user_input)
    input_words = set(cleaned_input.split())
    
    best_answer = None
    best_score = 0
    
    for category, data in QA_DATA.items():
        keywords = data.get('keywords', [])
        answer = data.get('answer', '')
        
        for keyword in keywords:
            cleaned_keyword = clean_text(keyword)
            
            # Strategy 1: Exact match
            if cleaned_keyword == cleaned_input:
                return answer, 1.0
            
            # Strategy 2: Keyword is contained in input
            if cleaned_keyword in cleaned_input:
                score = len(cleaned_keyword) / len(cleaned_input) + 0.5
                if score > best_score:
                    best_score = score
                    best_answer = answer
            
            # Strategy 3: Input words overlap with keyword words
            keyword_words = set(cleaned_keyword.split())
            overlap = len(input_words & keyword_words)
            if overlap > 0:
                score = overlap / max(len(input_words), len(keyword_words))
                if score > best_score:
                    best_score = score
                    best_answer = answer
            
            # Strategy 4: Fuzzy similarity
            fuzzy_score = similarity_score(cleaned_input, cleaned_keyword)
            if fuzzy_score > 0.7 and fuzzy_score > best_score:
                best_score = fuzzy_score
                best_answer = answer
    
    # Only return if confidence is above threshold
    if best_score > 0.3:
        return best_answer, best_score
    
    return None, 0

# ─────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────

@app.route('/')
def index():
    """Serve the main chat interface"""
    return render_template('index.html')

@app.route('/chat', methods=['POST'])
def chat():
    """
    Main chat endpoint.
    
    Accepts: POST JSON { "message": "user input" }
    Returns: JSON { "reply": "bot response", "confidence": float, "timestamp": str }
    """
    try:
        # Parse request body
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({
                'error': 'Invalid request. Please provide a "message" field.',
                'reply': '⚠️ I received an invalid request. Please try again.',
                'confidence': 0
            }), 400
        
        user_message = data['message'].strip()
        
        # Validate message
        if not user_message:
            return jsonify({
                'reply': '🤔 It looks like you sent an empty message. What would you like to know?',
                'confidence': 0,
                'timestamp': time.strftime('%H:%M')
            })
        
        if len(user_message) > 500:
            return jsonify({
                'reply': '⚠️ Your message is too long. Please keep it under 500 characters.',
                'confidence': 0,
                'timestamp': time.strftime('%H:%M')
            })
        
        # Find best matching answer
        answer, confidence = find_best_match(user_message)
        
        if answer:
            reply = answer
        else:
            # Fallback response for unknown questions
            reply = (
                "🤔 Hmm, I don't have a specific answer for that yet. "
                "I'm currently trained on predefined topics like Python, AI, Machine Learning, "
                "Web Development, and more. Try asking me about one of those topics, "
                "or type **'help'** to see what I can answer!"
            )
        
        # Simulate slight processing delay (optional, for realism)
        # time.sleep(0.5)
        
        return jsonify({
            'reply': reply,
            'confidence': round(confidence, 2),
            'timestamp': time.strftime('%H:%M')
        })
    
    except Exception as e:
        print(f"❌ Error processing chat request: {e}")
        return jsonify({
            'reply': '⚠️ Something went wrong on my end. Please try again!',
            'confidence': 0,
            'timestamp': time.strftime('%H:%M')
        }), 500

@app.route('/questions', methods=['GET'])
def get_questions():
    """Return list of available question categories (for UI hints)"""
    categories = []
    for key, data in QA_DATA.items():
        if data.get('keywords'):
            categories.append({
                'category': key,
                'sample': data['keywords'][0]
            })
    return jsonify({'categories': categories, 'total': len(categories)})

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'bot': 'ShwethanGPT',
        'version': '1.0.0',
        'qa_loaded': len(QA_DATA)
    })

# ─────────────────────────────────────────────
# Run the App
# ─────────────────────────────────────────────
if __name__ == '__main__':
    print("=" * 50)
    print("  🤖 ShwethanGPT is starting up...")
    print(f"  📚 Loaded {len(QA_DATA)} Q&A categories")
    print("  🌐 Visit: http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)
