export type AppStep =
  | 'api-key'
  | 'reference-upload'
  | 'reference-edit'
  | 'batch-upload'
  | 'batch-processing'
  | 'results';

export interface ImageFile {
  id: string;
  name: string;
  base64: string;
  previewUrl: string;
}

export interface BatchJob {
  imageId: string;
  imageName: string;
  runpodJobId: string | null;
  status: 'pending' | 'queued' | 'in-progress' | 'completed' | 'failed';
  resultBase64: string | null;
  error: string | null;
}

export interface RunPodRunResponse {
  id: string;
  status: string;
}

export interface RunPodStatusResponse {
  id: string;
  status: 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  output?: {
    result?: string;
  };
  error?: string;
}
