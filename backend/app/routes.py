"""Flask routes for PaisaLens backend API."""
"""Flask routes for PaisaLens backend API."""
from flask import Blueprint, jsonify

api = Blueprint('api', __name__)

health = Blueprint('health', __name__)
metadata = Blueprint('metadata', __name__)

@health.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'service': 'PaisaLens Backend',
        'version': '1.0.0'
    })

@metadata.route('/metadata', methods=['GET'])
def metadata_endpoint():
    """Application metadata endpoint."""
    return jsonify({
        'name': 'PaisaLens',
        'description': 'Privacy-preserving UPI & SMS receipt auto-categorizer',
        'version': '1.0.0',
        'features': {
            'transactions': True,
            'sms_import': True,
            'ai_categorization': True,
            'analytics': True,
            'offline': True
        },
        'privacy': {
            'local_first': True,
            'no_cloud_sync': True,
            'no_external_apis': True
        }
    })