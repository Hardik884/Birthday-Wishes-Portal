const DEFAULT_LOCAL_ENDPOINT = 'http://localhost:3001/api/wishes';
const AWS_RESOURCE_SEGMENT = 'birthday-wishes-api';

function normalizeApiEndpoint(rawValue?: string): string {
  const raw = rawValue?.trim();

  if (!raw) {
    return DEFAULT_LOCAL_ENDPOINT;
  }

  const normalized = raw.replace(/\/+$/, '');
  const isAwsEndpoint = /amazonaws\.com/i.test(normalized);
  const hasResourceSegment = normalized
    .toLowerCase()
    .includes(`/${AWS_RESOURCE_SEGMENT}`);
  const isLocalEndpoint = /localhost|127\.0\.0\.1/i.test(normalized);
  let pathname = '';

  try {
    pathname = new URL(normalized).pathname.replace(/\/+$/, '');
  } catch {
    pathname = '';
  }

  if (isAwsEndpoint && !hasResourceSegment) {
    return `${normalized}/${AWS_RESOURCE_SEGMENT}`;
  }

  if (isLocalEndpoint && (!pathname || pathname === '')) {
    return `${normalized}/api/wishes`;
  }

  return normalized;
}

const API_BASE_URL = normalizeApiEndpoint(import.meta.env.VITE_API_URL);

export interface Wish {
  id: string;
  name: string;
  message: string;
  photo_url?: string;
  created_at: string;
}

export async function getWishes(): Promise<Wish[]> {
  const response = await fetch(`${API_BASE_URL}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch wishes');
  }
  
  return response.json();
}

export async function addWish(wish: Omit<Wish, 'id' | 'created_at'>): Promise<void> {
  const response = await fetch(`${API_BASE_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(wish),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to add wish' }));
    throw new Error(error.error || 'Failed to add wish');
  }
}
