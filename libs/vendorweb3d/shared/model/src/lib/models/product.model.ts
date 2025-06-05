import { DownloadPath } from './download-file.model';

export interface Product {
  id: number;
  manufacturer: string;
  productLine: string;
  description: string;
  image: string;
  path: string;
  downloadPath: DownloadPath;
  isFergusonApproved: boolean;
  fileTypes: string[];
}

export interface ProductDetails {
  description: string;
  files: ProductDetailsFile[];
  id: number;
  image: string;
  isFergusonApproved: boolean;
  material: string;
  manufacturer: string;
  path: string;
  downloadPath: DownloadPath;
  productLine: string;
}

export interface ProductDetailsFile {
  id?: string;
  productId?: number;
  fileName: string;
  image: string;
  fileType: string;
  applicationVersion: number | null;
  sizeInBytes?: number;
}