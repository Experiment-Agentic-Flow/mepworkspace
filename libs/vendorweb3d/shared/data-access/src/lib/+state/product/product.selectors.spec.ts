import { PRODUCT_FEATURE_KEY, ProductState } from './product.reducer';
import { selectProductState, productQuery } from './product.selectors';

describe('Product Selectors', () => {
  it('selectProductState should select the feature state', () => {
    const mockProductState: ProductState = {
      productDetails: {
        id: null,
        files: [],
      },
      loading: false,
      errorMessage: null,
    } as any;

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = selectProductState(state);

    expect(result).toBe(mockProductState);
  });

  it('selectProductDetails should select product details data', () => {
    const mockProductState: ProductState = {
      productDetails: {
        id: 125,
        files: [],
      },
      loading: false,
      errorMessage: null,
    } as any;

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = productQuery.selectProductDetails(state);

    expect(result).toBe(mockProductState.productDetails);
  });

  it('selectProductDetailsLoading should select product details loading state', () => {
    const mockProductState: ProductState = {
      productDetails: {} as any,
      loading: true,
      errorMessage: null,
    };

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = productQuery.selectProductDetailsLoading(state);

    expect(result).toBe(mockProductState.loading);
  });

  it('selectManufacturersError should select product details error', () => {
    const mockProductState: ProductState = {
      productDetails: {} as any,
      loading: false,
      errorMessage: 'Test',
    };

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = productQuery.selectProductDetailsError(state);

    expect(result).toBe(mockProductState.errorMessage);
  });
});
