export interface DownloadHistory {
  id?: string;
  productId: number;
  fileType: string;
  applicationVersion: number | null;
  image: string;
  fileName: string;
  downloadedAt: string;
  isUpdateAvailable: boolean;
}
