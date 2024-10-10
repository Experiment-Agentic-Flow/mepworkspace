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
      errorMessage: null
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
        items: [{ name: 'test', image: 'test' }],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
      errorMessage: null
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
        items: [{ name: 'test', image: 'test' }],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
      errorMessage: null
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = manufacturersQuery.selectManufacturersItems(state);

    expect(result).toBe(mockManufacturersState.manufacturersData.items);
  });

  it('selectManufacturersLoading should select manufacturers loading state', () => {
    const mockManufacturersState: ManufacturersState = {
      manufacturersData: {} as any,
      loading: true,
      errorMessage: null
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = manufacturersQuery.selectManufacturersLoading(state);

    expect(result).toBe(mockManufacturersState.loading);
  });

  it('selectManufacturersError should select manufacturers error', () => {
    const mockManufacturersState: ManufacturersState = {
      manufacturersData: {} as any,
      loading: false,
      errorMessage: 'Test'
    };

    const state = {
      [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
    };

    const result = manufacturersQuery.selectManufacturersError(state);

    expect(result).toBe(mockManufacturersState.errorMessage);
  });
});
