import { PRODUCT_DETAILS_MOCK } from '@hcworkspace/vendorweb3d/shared/model';
import { PRODUCT_FEATURE_KEY, ProductState } from './product.reducer';
import { selectProductState, productQuery } from './product.selectors';

describe('Product Selectors', () => {
  it('selectProductState should select the feature state', () => {
    const mockProductState: ProductState = {
      productDetails: PRODUCT_DETAILS_MOCK,
      loading: false,
    };

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = selectProductState(state);

    expect(result).toBe(mockProductState);
  });

  it('selectProductDetails should select product details data', () => {
    const mockProductState: ProductState = {
      productDetails: PRODUCT_DETAILS_MOCK,
      loading: false,
    };

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = productQuery.selectProductDetails(state);

    expect(result).toBe(mockProductState.productDetails);
  });

  it('selectProductDetailsLoading should select product details loading state', () => {
    const mockProductState: ProductState = {
      productDetails: PRODUCT_DETAILS_MOCK,
      loading: true,
    };

    const state = {
      [PRODUCT_FEATURE_KEY]: mockProductState,
    };

    const result = productQuery.selectProductDetailsLoading(state);

    expect(result).toBe(mockProductState.loading);
  });
});
