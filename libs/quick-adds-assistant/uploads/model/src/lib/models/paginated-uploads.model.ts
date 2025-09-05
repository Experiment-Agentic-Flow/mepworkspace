import { UploadFile } from './upload-file.model';

export interface PaginatedUploads {
    pageNumber: number;
    pageSize: number;
    itemCount: number;
    totalPages: number;
    totalItems: number;
    items: UploadFile[];
    loading?: boolean;
}
