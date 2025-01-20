export interface Product {
  id: number;
  manufacturer: string;
  productLine: string;
  description: string;
  image: string;
  path: string;
  isFergusonApproved: boolean;
  fileTypes: string[];
  selected?: boolean;
}

export interface ProductCardConfig {
  perPage: number;
  itemHeight: number;
  itemWidth?: number;
  rows: number;
  margin: number;
}

export interface VirtualProduct {
  data: Product;
  offsetTop?: number;
  offsetLeft?: number;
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
  productLine: string;
}

export interface ProductDetailsFile {
  id?: string;
  productId?: number;
  fileName: string;
  image: string;
  fileType: string;
  sizeInBytes?: number;
}
