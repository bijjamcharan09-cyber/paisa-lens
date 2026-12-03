"""PaisaLens Flask backend application."""
import os
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or os.urandom(32)

# Production-safe CORS configuration
raw_cors_origins = (
    os.environ.get('CORS_ORIGINS')
    or os.environ.get('FRONTEND_URL')
    or '*'
)
cors_origins = (
    [origin.strip() for origin in raw_cors_origins.split(',') if origin.strip()]
    if raw_cors_origins != '*'
    else '*'
)
CORS(app, resources={r"/api/*": {"origins": cors_origins}})

from .routes import bp

app.register_blueprint(bp, url_prefix='/api')


@app.route('/', methods=['GET'])
def index():
    """Root backend status and API discovery endpoint."""
    payload = {
        'name': 'PaisaLens',
        'service': 'PaisaLens Backend',
        'status': 'healthy',
        'version': '1.0.0',
        'architecture': 'local-first',
        'endpoints': {
            'health': '/api/health',
            'metadata': '/api/metadata',
        },
    }
    frontend_url = os.environ.get('FRONTEND_URL')
    if frontend_url:
        payload['frontend_url'] = frontend_url
    return jsonify(payload)


if __name__ == "__main__":
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    app.run(debug=debug, host="0.0.0.0", port=port)

# For WSGI servers
application = app
