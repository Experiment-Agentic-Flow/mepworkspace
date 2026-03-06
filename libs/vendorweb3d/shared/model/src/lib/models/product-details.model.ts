import { DownloadPath } from './download-file.model';

export interface ProductDetails {
  description: string;
  files: ProductDetailsFile[];
  id: number;
  image: string;
  isFergusonApproved: boolean;
  material: string;
  manufacturer: string;
  alternateManufacturer?: string;
  brand?: string;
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
  applicationVersion?: number;
}
