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
