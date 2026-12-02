"""PaisaLens Flask backend application."""
import os
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)

# Production-safe CORS configuration
cors_origins = os.environ.get('CORS_ORIGINS', '*')
CORS(app, resources={r"/api/*": {"origins": cors_origins}})

from backend.app.routes import bp

app.register_blueprint(bp, url_prefix='/api')

if __name__ == "__main__":
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=True, host="0.0.0.0", port=port)

# For WSGI servers
application = app