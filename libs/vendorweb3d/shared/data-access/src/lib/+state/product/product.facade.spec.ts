import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dProductFacade } from './product.facade';
import { ProductPartialState } from './product.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ProductActions from './product.actions';

describe('ProductFacade', () => {
  let actions$: ReplaySubject<number>;
  let store: MockStore<ProductPartialState>;
  let productFacade: Vendorweb3dProductFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dProductFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ProductPartialState>;
    productFacade = TestBed.inject(Vendorweb3dProductFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(productFacade).toBeTruthy();
  });

  it('loadProductDetails should dispatch appropriate action', () => {
    const productId = 1;

    productFacade.loadProductDetails(productId);

    expect(store.dispatch).toHaveBeenCalledWith(ProductActions.loadProductDetails({ productId }));
  });
});
