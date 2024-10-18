import { initialState, productReducer } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Action } from '@ngrx/store';
import * as ProductActions from './product.actions';

describe('Product Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = productReducer(
      {
        productDetails: {
          description: null,
          files: [],
          id: null,
          image: null,
          isFergusonApproved: null,
          material: null,
          manufacturer: null,
          path: null,
          productLine: null,
        },
        loading: false,
        errorMessage: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Load Product Details', () => {
    it('should update the state with the load product details', () => {
      const props = {
        productId: 1,
      };
      const action = ProductActions.loadProductDetails(props);

      const newState = productReducer(initialState, action);

      expect(newState.loading).toBeTruthy();
    });
  });

  describe('Load Product Details Success', () => {
    it('should update the state with the loaded product details', () => {
      const mockedProductDetails = {
        id: 'ProductDetailsId',
        files: [],
      };
      const action = ProductActions.loadProductDetailsSuccess({ productDetails: mockedProductDetails as any });

      const newState = productReducer(initialState, action);
      expect(newState.productDetails).toEqual(mockedProductDetails);
    });
  });

  describe('Load Product Details Failure', () => {
    it('should set product details loading to false and set errorMessage', () => {
      const errorMessage = 'Test Error';
      const action = ProductActions.loadProductDetailsFailure({ errorMessage });

      const result = productReducer(initialState, action);

      expect(result.loading).toBeFalsy();
      expect(result.errorMessage).toEqual(errorMessage);
    });
  });
});
