export interface DownloadHistory {
  id?: string;
  productId: number;
  fileType: string;
  image: string;
  fileName: string;
  downloadedAt: string;
  isUpdateAvailable: boolean;
}
