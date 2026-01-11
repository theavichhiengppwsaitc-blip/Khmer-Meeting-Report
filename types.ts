
export interface ProcessingState {
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
}

export interface ReportData {
  transcription: string;
  report: string;
  summary: string;
}
