import { environment } from '../../environments/environment';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function apiUrl(path: string): string {
  const base = environment.apiBaseUrl.replace(/\/+$/, '');
  const root = base.endsWith('/api/v1') ? base : `${base}/api/v1`;
  return `${root}${path}`;
}

export interface ApiFetchInput {
  path: string;
  method: 'GET' | 'POST';
  bearerToken?: string | null;
  body?: Record<string, unknown>;
}

export async function apiFetch(input: ApiFetchInput): Promise<unknown> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (input.bearerToken) {
    headers['Authorization'] = `Bearer ${input.bearerToken}`;
  }

  let response: Response;
  try {
    response = await fetch(apiUrl(input.path), {
      method: input.method,
      headers,
      body: input.body === undefined ? undefined : JSON.stringify(input.body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the API server.');
  }

  if (!response.ok) {
    let code = 'INTERNAL_ERROR';
    let message = `Request failed with status ${response.status}.`;
    try {
      const payload = (await response.json()) as { error?: { code?: string; message?: string } };
      if (payload.error?.code) code = payload.error.code;
      if (payload.error?.message) message = payload.error.message;
    } catch {
      throw new ApiError(response.status, code, message);
    }
    throw new ApiError(response.status, code, message);
  }

  return response.json();
}
