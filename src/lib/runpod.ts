import { RUNPOD_BASE_URL } from './constants';
import type { RunPodRunResponse, RunPodStatusResponse } from '@/types';

const apiKey = process.env.RUNPOD_API_KEY!;
const endpointId = process.env.RUNPOD_ENDPOINT_ID!;

async function runpodFetch(url: string, body?: object) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`RunPod API error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function runSync(input: Record<string, unknown>) {
  return runpodFetch(
    `${RUNPOD_BASE_URL}/${endpointId}/runsync`,
    { input }
  );
}

export async function runAsync(input: Record<string, unknown>): Promise<RunPodRunResponse> {
  return runpodFetch(
    `${RUNPOD_BASE_URL}/${endpointId}/run`,
    { input }
  );
}

export async function pollStatus(jobId: string): Promise<RunPodStatusResponse> {
  return runpodFetch(
    `${RUNPOD_BASE_URL}/${endpointId}/status/${jobId}`
  );
}
