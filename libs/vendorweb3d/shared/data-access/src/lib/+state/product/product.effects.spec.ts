import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dProductEffects } from './product.effects';
import { ProductDetailsService } from '../../services/product/product-details.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import * as ProductActions from './product.actions';
import { Store } from '@ngrx/store';
import { PRODUCT_DETAILS_MOCK } from '@hcworkspace/vendorweb3d/shared/model';

describe('Product Effects', () => {
  let actions$: ReplaySubject<{ productId: string | number }>;
  let effects: Vendorweb3dProductEffects;
  let productDetailsService: ProductDetailsService;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const productDetailsServiceStub: Partial<ProductDetailsService> = {
      getProductDetails: jest.fn().mockReturnValue(of({})),
    };

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dProductEffects,
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: ProductDetailsService, useFactory: () => productDetailsServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dProductEffects);
    productDetailsService = TestBed.inject(ProductDetailsService);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dProductEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch productEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: ProductActions.productEffectsInit.type });
    });
  });

  describe('loadProductDetails$', () => {
    it('should load product details and dispatch "loadProductDetailsSuccess"', () => {
      jest.spyOn(productDetailsService, 'getProductDetails').mockReturnValue(of(PRODUCT_DETAILS_MOCK));

      let result = null;
      const props = { productId: 'test' };

      effects.loadProductDetails$.subscribe((action) => (result = action));

      actions$.next(ProductActions.loadProductDetails(props));

      expect(productDetailsService.getProductDetails).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        ProductActions.loadProductDetailsSuccess({
          productDetails: PRODUCT_DETAILS_MOCK,
        })
      );
    });

    it('should dispatch loadProductDetailsFailure action when error is thrown', () => {
      let result = null;
      const error = new Error('error');
      const props = { productId: 'test' };

      jest.spyOn(productDetailsService, 'getProductDetails').mockReturnValue(throwError(() => error));

      effects.loadProductDetails$.subscribe((action) => (result = action));

      actions$.next(ProductActions.loadProductDetails(props));

      expect(productDetailsService.getProductDetails).toHaveBeenCalledTimes(1);
      expect(result).toEqual(ProductActions.loadProductDetailsFailure({ errorMessage: error }));
    });
  });
});
