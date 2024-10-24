import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ProductDetailsService } from '@hcworkspace/vendorweb3d/shared/data-access';
import * as ProductActions from './product.actions';

@Injectable()
export class Vendorweb3dProductEffects {
  constructor(
    protected actions$: Actions,
    protected productDetailsService: ProductDetailsService
  ) {}

  loadProductDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.loadProductDetails),
      switchMap(({ productId }) =>
        this.productDetailsService.getProductDetails(productId).pipe(
          map((productDetails) => ProductActions.loadProductDetailsSuccess({ productDetails })),
          catchError((error) => of(ProductActions.loadProductDetailsFailure({ errorMessage: error })))
        )
      )
    )
  );
}
