"""Tests for Flask backend routes."""
import pytest
import json
from backend.app import app


@pytest.fixture
def client():
    """Create a test client for the Flask app."""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client


def test_root_endpoint(client):
    """Test the root backend index endpoint."""
    response = client.get('/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['service'] == 'PaisaLens Backend'
    assert data['status'] == 'healthy'
    assert data['endpoints']['health'] == '/api/health'
    assert data['endpoints']['metadata'] == '/api/metadata'


def test_health_check(client):
    """Test the health check endpoint."""
    response = client.get('/api/health')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['status'] == 'healthy'
    assert data['service'] == 'PaisaLens Backend'
    assert data['version'] == '1.0.0'


def test_metadata_endpoint(client):
    """Test the metadata endpoint."""
    response = client.get('/api/metadata')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['name'] == 'PaisaLens'
    assert data['description'] == 'Privacy-preserving UPI & SMS receipt auto-categorizer'
    assert data['version'] == '1.0.0'
    assert data['features']['transactions'] is True
    assert data['features']['offline'] is True
    assert data['privacy']['local_first'] is True


def test_cors_headers(client):
    """Test that CORS headers are present."""
    response = client.get('/api/health')
    assert 'Access-Control-Allow-Origin' in response.headers


def test_unknown_route(client):
    """Test that unknown routes return 404."""
    response = client.get('/unknown-route')
    assert response.status_code == 404