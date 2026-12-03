export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}

export interface BackendMetadataResponse {
  name: string;
  description: string;
  version: string;
  features: Record<string, boolean>;
  privacy: Record<string, boolean>;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Returns the configured backend base URL, or an empty string to route
 * `/api/*` requests through same-origin / Vite dev proxy.
 */
export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (!configured) {
    return '';
  }
  return configured.trim().replace(/\/+$/, '');
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = (await response.json()) as { error?: string; message?: string };
      message = errorBody.error || errorBody.message || message;
    } catch {
      // Ignore non-JSON error responses and fall back to status message.
    }
    throw new ApiError(message, response.status);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(
      'Expected JSON response from backend API (verify VITE_API_BASE_URL)',
      response.status
    );
  }

  return (await response.json()) as T;
}

export const apiClient = {
  getHealth(signal?: AbortSignal): Promise<HealthResponse> {
    return apiRequest<HealthResponse>('/api/health', signal ? { signal } : {});
  },

  getMetadata(signal?: AbortSignal): Promise<BackendMetadataResponse> {
    return apiRequest<BackendMetadataResponse>('/api/metadata', signal ? { signal } : {});
  },
};
