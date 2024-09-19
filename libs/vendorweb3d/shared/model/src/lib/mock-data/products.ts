import { Product } from '../interfaces/product/product.interface';

export const MOCK_PRODUCTS: Product[] = Array.from({ length: 60 }, (_, index) => ({
  _id: index + 1,
  materialName: `Material ${index + 1}`,
  manufacturerName: `Manufacturer ${index + 1}`,
  productLine: `Line ${index + 1}`,
  base64Image: `Image ${index + 1}`,
  isFittingDataDocument: false,
  catalogLocation: '',
  catalogName: '',
  componentGroup: '',
  componentGroupID: 0,
  discontinued: false,
  fittingEntryID: 0,
  fittingIDNumber: '',
  fittingTypeID: 0,
  fittingUnitsName: '',
  installType: '',
  installTypeID: 0,
  longDescription: '',
  manufacturerAbbreviation: '',
  manufacturerID: 0,
  manufProductLineID: 0,
  materialID: 0,
  materialSchedule: '',
  numberOfConnections: 0,
  product: '',
  productDiscipline: '',
  productDisciplineID: 0,
  productURL: '',
  schedule: '',
  scheduleID: 0,
  shortDescription: '',
  subProductID: 0,
  subProductName: '',
  sysQueLongDescription: '',
  textMatchScore: 0,
  unitsName: '',
  unitsOriginID: 0,
  valveClass: '',
  valveClassID: 0,
}));

export const PRODUCT_CORE = {
  _id: 1,
  longDescription: 'Material',
  manufacturerName: 'ABB',
  productLine: 'Line',
  base64Image: '',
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
