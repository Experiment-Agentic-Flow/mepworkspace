import { ExtractedImageText } from './extracted-image-text.model';

export interface ImageTextExtractionResponse {
  id: string;
  status: ImageTextExtractionStatus;
  data: Array<ExtractedImageText>;
}

export enum ImageTextExtractionStatus {
  FAILED = 'failed',
  FINISHED = 'finished',
  PROCESSING = 'processing',
}
