import { UploadResult } from './upload-result.model';

export interface PaginatedResultUploads {
  pageNumber: number;
  pageSize: number;
  itemCount: number;
  totalPages: number;
  totalItems: number;
  items: UploadResult[];
  loading?: boolean;
}
