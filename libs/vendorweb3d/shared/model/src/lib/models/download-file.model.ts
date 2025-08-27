import { ProductDetailsFile } from './product-details.model';

export interface FileDownload {
  fileType: string;
  applicationVersion?: number;
  downloadUrl: string;
  fileName: string;
  image: string;
}

export interface DownloadFile {
  productId: number;
  path: string;
  downloadPath: DownloadPath;
  fileDownloads: FileDownload[];
}

export interface FileDownloadParams {
  productId: number;
  fileTypes?: string[];
  items?: FileDownloadItem[];
}

export interface FileDownloadItem {
  fileType: string;
  applicationVersion?: number;
}

export interface FileDownloadResult {
  path: string;
  fileName: string;
  fileType: string;
  applicationVersion?: number;
  productId: number;
  fileUrl: string,
  imageUrl: string
}

export interface DownloadState {
  screenType: string;
  isDownloading: boolean;
  isDownloadingSingleFile: boolean;
  isCancelingDownload: boolean;
  progressPercent: number;
}

export interface DownloadFilesData {
  screenType: string;
  message?: string;
  filesIds: string[];
  productsIds?: number[];
}

export interface DownloadFilesInitState {
  screenType: string;
  initDownload: boolean;
}

export interface ScreenDownloads {
  items: ProductDetailsFile[];
  screenType: string;
  addedItemsCount: number;
  testField?: string;
  previousDownloadsListLength?: number;
}

export interface DownloadPath {
  basic: string;
  advanced: string;
}

export interface DownloadScreenState {
  isDownloading: boolean;
  files: ProductDetailsFile[];
  processedFilesCount: number;
  skipExistingFiles: boolean;
  replaceExistingFiles: boolean;
  successedDownloadedFilesIds: string[];
  successedDownloadedProductsIds: number[];
  failedDownloadedFilesIds: string[];
  failedDownloadedProductsIds: number[];
  isCancelingDownload: boolean;
}
