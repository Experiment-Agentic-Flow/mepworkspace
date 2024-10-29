export interface FileDownload {
  fileType: string;
  downloadUrl: string;
  fileName: string;
  image: string;
}
export interface DownloadFile {
  productId: number;
  path: string;
  fileDownloads: FileDownload[];
}

export interface FileDownloadParams {
  productId: number;
  fileTypes: string[];
}
