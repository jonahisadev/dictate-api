// Shared TypeScript types for the API

export interface JobResponse {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
}
