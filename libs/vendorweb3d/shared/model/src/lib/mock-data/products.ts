import { Product } from '../models/product.model';

export const MOCK_PRODUCTS: Product[] = Array.from({ length: 60 }, (_, index) => ({
  id: index,
  manufacturer: `manufacturer ${index + 1}`,
  description: '',
  productLine: '',
  image: '',
  path: '',
  downloadPath: {
    advanced: '',
    basic: '',
  },
  isFergusonApproved: false,
  fileTypes: ['itm'],
}));

export const PRODUCT_MOCK: Product = {
  id: 1,
  manufacturer: 'Material',
  description: 'ABB',
  productLine: 'Line',
  image: '',
  path: '',
  downloadPath: {
    advanced: '',
    basic: '',
  },
  isFergusonApproved: false,
  fileTypes: ['itm'],
};

export const PRODUCT_DETAILS_MOCK = {
  description: 'Test product',
  files: [
    {
      fileName: 'file1',
      image: 'image1',
      fileType: 'itm',
      applicationVersion: null,
      sizeInBytes: 2048,
    },
    {
      fileName: 'file2',
      image: 'image2',
      fileType: 'itm',
      applicationVersion: null,
      sizeInBytes: 1024,
    },
  ],
  id: 1,
  image: 'string',
  isFergusonApproved: true,
  material: 'Test material',
  manufacturer: 'Test manufacturer',
  path: '/test/path',
  downloadPath: {
    advanced: '/test/path',
    basic: '/test',
  },
  productLine: 'Test product line',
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
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
  loading: false,
  facets: {
    categories: [],
    manufacturers: [],
    materials: [],
    installTypes: [],
    productTypes: [],
  },
};

export const PRODUCTS_PAGINATED_OBJECT = {
  items: MOCK_PRODUCTS,
  itemCount: 100,
  totalPages: 2,
  totalItems: 100,
  pageNumber: 1,
  pageSize: 50,
  facets: {
    categories: [],
    manufacturers: [],
    materials: [],
    installTypes: [],
    productTypes: [],
  },
};

export const MOCK_SEARCH_KEY = 'mock-search-key';
export const MOCK_RECORD_COUNT = 100;
export const MOCK_START_INDEX = 0;
