import { ImportItemsStatus } from "./import-items-status.enum";

export interface UploadFile {
    id: string;
    file: File;
    progressValue: number;
    estimatedTimeRemaining: number;
    uploadStartTime: number;
    importStatus: ImportItemsStatus;
    hasError: boolean;
}
