import { ManufacturersData } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { MANUFACTURERS_FEATURE_KEY, ManufacturersState } from './manufacturers.reducer';
import { selectManufacturersState, manufacturersQuery } from './manufacturers.selectors';

describe('Manufacturers Selectors', () => {
  it('selectManufacturersState should select the feature state', () => {
    const mockManufacturersState: ManufacturersState = {
      manufacturersData: {
        itemCount: null,
        totalPages: null,
        totalItems: null,
        items: [],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = selectManufacturersState(state);

    expect(result).toBe(mockManufacturersState);
  });

  it('selectManufacturersData should select manufacturers data', () => {
    const mockManufacturersState: ManufacturersState = {
      manufacturersData: {
        itemCount: null,
        totalPages: null,
        totalItems: null,
        items: [
          {
            name: 'test',
            image: 'test',
            id: 0,
          },
        ],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = manufacturersQuery.selectManufacturersData(state);

    expect(result).toBe(mockManufacturersState.manufacturersData);
  });

  it('selectManufacturersItems should select manufacturers items', () => {
    const mockManufacturersState: ManufacturersState = {
      manufacturersData: {
        itemCount: null,
        totalPages: null,
        totalItems: null,
        items: [
          {
            name: 'test',
            image: 'test',
            id: 0,
          },
        ],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = manufacturersQuery.selectManufacturersItems(state);

    expect(result).toBe(mockManufacturersState.manufacturersData.items);
  });

  it('selectManufacturersLoading should select manufacturers loading state', () => {
    const mockManufacturersState: ManufacturersState = {
      manufacturersData: {} as ManufacturersData,
      loading: true,
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = manufacturersQuery.selectManufacturersLoading(state);

    expect(result).toBe(mockManufacturersState.loading);
  });

  describe('selectManufacturersPageNumber', () => {
    it('should select page number with fallback to 1', () => {
      const mockManufacturersState: ManufacturersState = {
        manufacturersData: {
          itemCount: null,
          totalPages: null,
          totalItems: null,
          items: [],
          pageNumber: 3,
          pageSize: null,
        },
        loading: false,
      };

      const state = {
        [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
      };

      const result = manufacturersQuery.selectManufacturersPageNumber(state);

      expect(result).toBe(3);
    });
  });

  describe('selectManufacturersTotalPages', () => {
    it('should select total pages with fallback to 0', () => {
      const mockManufacturersState: ManufacturersState = {
        manufacturersData: {
          itemCount: null,
          totalPages: 10,
          totalItems: null,
          items: [],
          pageNumber: null,
          pageSize: null,
        },
        loading: false,
      };

      const state = {
        [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
      };

      const result = manufacturersQuery.selectManufacturersTotalPages(state);

      expect(result).toBe(10);
    });
  });

  describe('selectManufacturersPageSize', () => {
    it('should select page size with fallback to 60', () => {
      const mockManufacturersState: ManufacturersState = {
        manufacturersData: {
          itemCount: null,
          totalPages: null,
          totalItems: null,
          items: [],
          pageNumber: null,
          pageSize: 60,
        },
        loading: false,
      };

      const state = {
        [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
      };

      const result = manufacturersQuery.selectManufacturersPageSize(state);

      expect(result).toBe(60);
    });
  });
});
