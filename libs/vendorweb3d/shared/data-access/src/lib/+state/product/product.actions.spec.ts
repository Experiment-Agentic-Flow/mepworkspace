import * as ProductActions from './product.actions';
import { manufacturersMockData } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

describe('Product Actions', () => {
  describe('Product Details Actions', () => {
    it('should create loadProductDetails action', () => {
      const props = { productId: 1 };
      const action = ProductActions.loadProductDetails(props);

      expect(action.type).toBe('[ProductDetails] Load Product Details');
    });

    it('should create loadProductDetailsSuccess action with payload', () => {
      const result: ProductDetails = {
        description: 'Test',
        files: [
          {
            fileName: 'Test name',
            image: 'Test image',
            fileType: 'Test type',
            sizeInBytes: 1024,
          },
        ],
        id: 1,
        image: 'string',
        isFergusonApproved: true,
        material: 'Test',
        manufacturer: 'string;',
        path: '/test/test/test',
        productLine: 'Test product line',
      };
      const action = ProductActions.loadProductDetailsSuccess({ productDetails: result });

      expect(action.type).toBe('[ProductDetails] Load Product Details Success');
      expect(action.productDetails).toEqual(result);
    });

    it('should create loadProductDetailsFailure action with payload', () => {
      const errorMessage = 'Error loading product details';
      const action = ProductActions.loadProductDetailsFailure({ errorMessage });

      expect(action.type).toBe('[ProductDetails] Load Product Details Failure');
      expect(action.errorMessage).toBe(errorMessage);
    });
  });

  it('should create productEffectsInit action', () => {
    const action = ProductActions.productEffectsInit();
    expect(action.type).toBe('[ProductDetails] Init');
  });
});
