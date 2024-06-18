export interface UploadFile {
    id: string;
    file: File;
    progressValue: number;
    estimatedTimeRemaining: number;
    uploadStartTime: number;
}
