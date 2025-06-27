export interface DownloadHistory {
  id?: string;
  productId: number;
  fileType: string;
  applicationVersion?: number;
  image: string;
  fileName: string;
  downloadedAt: string;
  isUpdateAvailable: boolean;
}
