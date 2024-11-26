import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProduct from './product.reducer';
import { Actions } from '@ngrx/effects';
import * as ProductActions from './product.actions';
import { productQuery } from './product.selectors';

@Injectable()
export class Vendorweb3dProductFacade {
  productDetails$ = this.store.select(productQuery.selectProductDetails);
  areProductDetailsLoading$ = this.store.select(productQuery.selectProductDetailsLoading);
  productDetailsLoadingError$ = this.store.select(productQuery.selectProductDetailsError);

  constructor(
    protected store: Store<fromProduct.ProductPartialState>,
    protected actions$: Actions
  ) {}

  loadProductDetails(productId: number | string): void {
    this.store.dispatch(ProductActions.loadProductDetails({ productId }));
  }
}
