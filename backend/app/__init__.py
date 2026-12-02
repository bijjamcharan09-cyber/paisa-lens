"""PaisaLens Flask backend application."""
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

from backend.app.routes import health, metadata

app.register_blueprint(health, url_prefix='/api')
app.register_blueprint(metadata, url_prefix='/api')

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)

# For WSGI servers
application = app