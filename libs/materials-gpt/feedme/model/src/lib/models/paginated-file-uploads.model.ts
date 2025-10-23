import { UploadFile } from './upload-file.model';

export interface PaginatedFileUploads {
    pageNumber: number;
    pageSize: number;
    itemCount: number;
    totalPages: number;
    totalItems: number;
    items: UploadFile[];
    loading?: boolean;
}
