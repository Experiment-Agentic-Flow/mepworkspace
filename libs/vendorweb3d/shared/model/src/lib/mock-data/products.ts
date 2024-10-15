import { Product } from '../models/product.model';

export const MOCK_PRODUCTS: Product[] = Array.from({ length: 60 }, (_, index) => ({
  id: index,
  manufacturer: `manufacturer ${index + 1}`,
  description: '',
  productLine: '',
  image: '',
  path: '',
  isFergusonApproved: false,
}));

export const PRODUCT_MOCK: Product = {
  id: 1,
  manufacturer: 'Material',
  description: 'ABB',
  productLine: 'Line',
  image: '',
  path: '',
  isFergusonApproved: false,
};

export const PRODUCTS_OBJECT = {
  items: MOCK_PRODUCTS,
  searchWords: 'mock-search-key',
  startIndex: 0,
  recordCount: 100,
  loading: false,
};

export const PRODUCTS_EMPTY_STATE = {
  items: [],
  searchWords: null,
  startIndex: null,
  recordCount: null,
  loading: false,
};

export const MOCK_SEARCH_KEY = 'mock-search-key';
export const MOCK_RECORD_COUNT = 100;
export const MOCK_START_INDEX = 0;
