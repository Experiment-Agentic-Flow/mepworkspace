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

export interface FileDownloadResult {
  blob: Blob;
  path: string;
  fileName: string;
  fileType: string;
  productId: number;
  imageBlob?: Blob;
}
