"""Flask routes for PaisaLens backend API."""
from flask import Blueprint, jsonify

bp = Blueprint('api', __name__)

@bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'service': 'PaisaLens Backend',
        'version': '1.0.0'
    })

@bp.route('/metadata', methods=['GET'])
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

# Export as health and metadata for backward compatibility
health = bp
metadata = bp