import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  CompanySymbolPointsIds,
  DefaultSymbolPointIds,
  SymbolPointResponse,
  SymbolPoints,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { SymbolPointsService } from '../services/symbol-points.service';
import * as SymbolPointsActions from './symbol-points.actions';
import { SymbolPointsFacade } from './symbol-points.facade';
import { SymbolPointsState } from './symbol-points.reducer';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPoints),
      switchMap(() => {
        return this.symbolPointsService.getAllIds().pipe(
          filter((IdsResponse: DefaultSymbolPointIds) => IdsResponse.data && IdsResponse.data.length > 0),
          switchMap((IdsResponse: DefaultSymbolPointIds) => {
            return this.symbolPointsService.getByIds(IdsResponse.data).pipe(
              map((response: SymbolPoints) => SymbolPointsActions.loadSymbolPointsSuccess({ payload: response.data })),
              catchError(() => of(SymbolPointsActions.loadSymbolPointsFailure()))
            );
          }),
          catchError(() => of(SymbolPointsActions.loadSymbolPointsFailure()))
        );
      })
    )
  );

  loadCompanySelectedSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadCompanySelectedSymbolPointIds),
      switchMap(() => {
        return this.symbolPointsService.getCompanySelectedSymbolPointsIds().pipe(
          map((response: CompanySymbolPointsIds) =>
            SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess({
              chosenDefaultSymbolPointIds: response.data.chosenDefaultSymbolPointIds,
              chosenSymbolPointIds: response.data.chosenSymbolPointIds,
            })
          ),
          catchError(() => {
            return of(SymbolPointsActions.loadCompanySelectedSymbolPointIdsFailure());
          })
        );
      })
    )
  );

  saveCompanySelectedSymbolPointIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.saveCompanySelectedSymbolPointIds),
      switchMap((action) => {
        return this.symbolPointsService
          .saveCompanySelectedSymbolPointIds(action.chosenSymbolPointIds, action.areDefaultSymbolPointIds)
          .pipe(
            map((savedCompanySymbolPointIds: CompanySymbolPointsIds) => {
              this.toastService.success(this.translocoService.translate('symbolPoints.symbolPointsUpdated'));
              return SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess(savedCompanySymbolPointIds.data);
            }),
            catchError(() => {
              this.toastService.error(this.translocoService.translate('symbolPoints.symbolPointsCouldNotBeUpdated'));
              return of(SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure());
            })
          );
      })
    )
  );

  createCustomSymbolPoint$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.createCustomCompanySymbolPoint),
      switchMap((payload) => {
        return this.symbolPointsService.createCompanySymbolPoint(payload.name, payload.svgSymbolContent).pipe(
          map((symbolPointResponse: SymbolPointResponse) => {
            this.toastService.success(this.translocoService.translate('symbolPoints.customSymbolPointCreated'));
            return SymbolPointsActions.createCustomCompanySymbolPointSuccess({ symbolPoint: symbolPointResponse.data });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('symbolPoints.customSymbolPointCreationFailed'));
            return of(SymbolPointsActions.createCustomCompanySymbolPointFailure());
          })
        );
      })
    )
  );

  //save selected custom company symbol point after creating with success
  saveSelectedCustomCompanySymbolPointAfterCreating$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.createCustomCompanySymbolPointSuccess),
      withLatestFrom(this.symbolPointsFacade.selectedCompanySymbolPointIds$),
      switchMap(([action, selectedCompanySymbolPointIds]) => {
        const newSelectedCompanySymbolPointIds = [...selectedCompanySymbolPointIds, action.symbolPoint.id];

        return this.symbolPointsService.saveCompanySelectedSymbolPointIds(newSelectedCompanySymbolPointIds, false).pipe(
          map((savedCompanySymbolPointIds: CompanySymbolPointsIds) => {
            return SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess(savedCompanySymbolPointIds.data);
          }),
          catchError(() => {
            return of(SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure());
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private customerFacade: CustomerFacade,
    private store: Store<SymbolPointsState>,
    private symbolPointsFacade: SymbolPointsFacade,
    private symbolPointsService: SymbolPointsService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    this.customerFacade.selectedCustomerId$.pipe(takeUntilDestroyed()).subscribe((customerSelectedId) => {
      if (customerSelectedId) {
        this.store.dispatch(SymbolPointsActions.loadSymbolPoints());
        this.store.dispatch(SymbolPointsActions.loadCompanySelectedSymbolPointIds());
      }
    });
  }
}
