export const PRODUCT_DETAILS_MOCK = {
  description: 'Test product',
  files: [
    {
      fileName: 'file1',
      image: 'image1',
      fileType: 'itm',
      applicationVersion: null,
    },
    {
      fileName: 'file2',
      image: 'image2',
      fileType: 'itm',
      applicationVersion: null,
    },
  ],
  id: 1,
  image: 'string',
  isFergusonApproved: true,
  material: 'Test material',
  manufacturer: 'Test manufacturer',
  alternateManufacturer: null,
  brand: 'Test Brand',
  path: '/test/path',
  downloadPath: {
    advanced: '/test/path',
    basic: '/test',
  },
  productLine: 'Test product line',
};

export const PRODUCTS_OBJECT = {
  items: PRODUCT_DETAILS_MOCK,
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
    alternateManufacturers: [],
    brands: [],
    materials: [],
    installTypes: [],
    productTypes: [],
    materialSchedule: [],
    pressureClass: [],
  },
};

export const PRODUCTS_PAGINATED_OBJECT = {
  items: [PRODUCT_DETAILS_MOCK],
  itemCount: 100,
  totalPages: 2,
  totalItems: 100,
  pageNumber: 1,
  pageSize: 50,
  facets: {
    categories: [],
    manufacturers: [],
    alternateManufacturers: [],
    brands: [],
    materials: [],
    installTypes: [],
    productTypes: [],
    materialSchedule: [],
    pressureClass: [],
  },
};

export const MOCK_SEARCH_KEY = 'mock-search-key';
export const MOCK_RECORD_COUNT = 100;
export const MOCK_START_INDEX = 0;
