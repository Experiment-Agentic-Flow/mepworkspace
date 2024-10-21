export interface Product {
  id: number;
  manufacturer: string;
  productLine: string;
  description: string;
  image: string;
  path: string;
  isFergusonApproved: boolean;
}

export interface ProductFile {
  id: number;
  fileName: string;
  fileType: string;
  size: string;
}

export interface ProductListConfig {
  perPage: number;
  itemHeight: number;
  itemWidth: number;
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

/**
 * TODO: We should have a single interface for ProductFile.
 * This is a temporary solution, as the changes affect a large number of files and functionality.
 * The changes need to be made iteratively.
 * After the full replacement, the redundant interface should be removed.
 */
export interface ProductDetailsFile {
  fileName: string;
  image: string;
  fileType: string;
  sizeInBytes: number;
}
