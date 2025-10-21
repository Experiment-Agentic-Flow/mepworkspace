import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import * as HvacTakeoffQuery from './hvac-takeoff.selectors';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { HVACContentProviderFactory } from '../services/hvac-content-provider-factory';

@Injectable()
export class HvacTakeoffEffects {
  constructor(
    private hvacContentProviderFactory: HVACContentProviderFactory,
    private actions$: Actions,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      withLatestFrom(this.hvacContentProviderFactory.hvacContentProviders$),
      switchMap(([action, providers]) => {
        return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
      }),
      map((content) => HvacTakeoffAction.contentDetailsLoaded({ content }))
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(HvacTakeoffQuery.getHvacTakeoffState)),
      map(([action, state]) => {
        const line: Partial<EstimateLineItem> = {
          catalog: Catalog.Custom,
          drawingId: action.annotationGroups?.[0]?.drawingId, // The line item will use the drawingId from the annotation group if available
        };
        return TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: line,
          annotationGroups: action?.annotationGroups,
        });
      })
    )
  );

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentDetailsLoaded),
      map((action) =>
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: action.content.catalog,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
          },
        })
      )
    )
  );
}
