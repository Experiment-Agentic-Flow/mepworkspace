import { productReducer, initialState } from './product.reducer';
import { Action } from '@ngrx/store';
import * as ProductActions from './product.actions';
import { PRODUCT_DETAILS_MOCK } from '@hcworkspace/vendorweb3d/shared/model';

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
          alternativeManufName: null,
          brand: null,
          path: null,
          downloadPath: {
            advanced: null,
            basic: null
          },
          productLine: null,
        },
        loading: false
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Update Product State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        productDetails: {
          description: null,
          files: [],
          id: null,
          image: null,
          isFergusonApproved: null,
          material: null,
          manufacturer: null,
          alternativeManufName: null,
          brand: null,
          path: null,
          downloadPath: {
            advanced: null,
            basic: null,
          },
          productLine: null,
        },
        loading: false,
        errorMessage: null,
      };

      const action = ProductActions.updateProductState({ restoredState });
      const currentState = {
        ...initialState,
        productDetails: {
          description: 'test',
          files: [],
          id: null,
          image: null,
          isFergusonApproved: null,
          material: null,
          manufacturer: null,
          alternativeManufName: null,
          brand: null,
          path: null,
          downloadPath: {
            advanced: null,
            basic: null,
          },
          productLine: null,
        },
      };

      const newState = productReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
    });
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
      const action = ProductActions.loadProductDetailsSuccess({ productDetails: PRODUCT_DETAILS_MOCK });

      const newState = productReducer(initialState, action);
      expect(newState.productDetails).toEqual(PRODUCT_DETAILS_MOCK);
    });
  });

  describe('Load Product Details Failure', () => {
    it('should set product details loading to false', () => {
      const errorMessage = 'Test Error';
      const action = ProductActions.loadProductDetailsFailure({ errorMessage });

      const result = productReducer(initialState, action);

      expect(result.loading).toBeFalsy();
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = ProductActions.resetState();
      const result = productReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
