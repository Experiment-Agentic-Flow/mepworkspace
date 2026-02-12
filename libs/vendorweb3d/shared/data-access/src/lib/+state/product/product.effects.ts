import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { ProductDetailsService } from '../../services/product/product-details.service';
import { ProductState, initialState } from './product.reducer';
import { selectProductState } from './product.selectors';
import * as ProductActions from './product.actions';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';


@Injectable()
export class Vendorweb3dProductEffects {
  constructor(
    protected actions$: Actions,
    protected productDetailsService: ProductDetailsService,
    protected stateRestoreService: StateRestoreService,
    private readonly store: Store<{ product: ProductState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: ProductActions.productEffectsInit.type };
  }
  
  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.productEffectsInit),
      withLatestFrom(this.store.select(selectProductState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return ProductActions.updateProductState({ restoredState });
      })
    )
  );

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
