import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProduct from './product.reducer';
import { Actions } from '@ngrx/effects';
import * as ProductActions from './product.actions';

@Injectable()
export class Vendorweb3dProductFacade {
  constructor(
    protected store: Store<fromProduct.ProductPartialState>,
    protected actions$: Actions
  ) {}

  loadProductDetails(productId: number | string): void {
    this.store.dispatch(ProductActions.loadProductDetails({ productId }));
  }
}
