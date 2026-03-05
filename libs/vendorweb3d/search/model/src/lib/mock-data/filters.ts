import { FilterData } from '../models/filter.model';

export const FILTERS_DATA_EMPTY_MOCK = {
  categories: [],
  manufacturers: [],
  alternateManufacturers: [],
  brands: [],
  materials: [],
  installTypes: [],
  productTypes: [],
};

export const FILTER_DATA_ADAPTED_MOCK: FilterData[] = [
  {
    type: 'categories',
    data: [
      {
        key: 'all',
        field: 'All Categories',
        value: 'Categories: All',
      },
      {
        key: 'Category1',
        field: 'Category1',
        value: 'Categories: Category1',
      },
      {
        key: 'Category2',
        field: 'Category2',
        value: 'Categories: Category2',
      },
    ],
  },
  {
    type: 'manufacturers',
    data: [
      {
        key: 'all',
        field: 'All Manufacturers',
        value: 'Manufacturers: All',
      },
      {
        key: 'Manufacturer1',
        field: 'Manufacturer1',
        value: 'Manufacturers: Manufacturer1',
      },
    ],
  },
  {
    type: 'alternateManufacturers',
    data: [
      {
        key: 'all',
        field: 'All Alternate Manufacturers',
        value: 'Alternate Manufacturers: All',
      },
      {
        key: 'AltManufacturer1',
        field: 'AltManufacturer1',
        value: 'Alternate Manufacturers: AltManufacturer1',
      },
    ],
  },
  {
    type: 'brands',
    data: [
      {
        key: 'all',
        field: 'All Brands',
        value: 'Brands: All',
      },
      {
        key: 'Brand1',
        field: 'Brand1',
        value: 'Brands: Brand1',
      },
    ],
  },
  {
    type: 'materials',
    data: [
      {
        key: 'all',
        field: 'All Materials',
        value: 'Materials: All',
      },
      {
        key: 'Material1',
        field: 'Material1',
        value: 'Materials: Material1',
      },
      {
        key: 'Material2',
        field: 'Material2',
        value: 'Materials: Material2',
      },
      {
        key: 'Material3',
        field: 'Material3',
        value: 'Materials: Material3',
      },
    ],
  },
  {
    type: 'installTypes',
    data: [
      {
        key: 'all',
        field: 'All Install Types',
        value: 'Install Types: All',
      },
      {
        key: 'Type1',
        field: 'Type1',
        value: 'Install Types: Type1',
      },
    ],
  },
  {
    type: 'productTypes',
    data: [
      {
        key: 'all',
        field: 'All Product Types',
        value: 'Product Types: All',
      },
      {
        key: 'ProductType1',
        field: 'ProductType1',
        value: 'Product Types: ProductType1',
      },
    ],
  },
];

export const FILTERS_TEST_DATA_MOCK = {
  categories: [
    {
      name: 'Category1',
      value: 'Category1',
      count: null,
    },
    {
      name: 'Category2',
      value: 'Category2',
      count: null,
    },
  ],
  manufacturers: [
    {
      name: 'Manufacturer1',
      value: 'Manufacturer1',
      count: null,
    },
    ],
  alternateManufacturers: [
    {
      name: 'AltManufacturer1',
      value: 'AltManufacturer1',
      count: null,
    },
  ],
  brands: [
    {
      name: 'Brand1',
      value: 'Brand1',
      count: null,
    },
  ],
  materials: [
    {
      name: 'Material1',
      value: 'Material1',
      count: null,
    },
    {
      name: 'Material2',
      value: 'Material2',
      count: null,
    },
    {
      name: 'Material3',
      value: 'Material3',
      count: null,
    },
  ],
  installTypes: [
    {
      name: 'Type1',
      value: 'Type1',
      count: null,
    },
  ],
  productTypes: [
    {
      name: 'ProductType1',
      value: 'ProductType1',
      count: null,
    },
  ],
};
