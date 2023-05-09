import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class AssemblyTakeoffEffects {
  constructor(private actions$: Actions, private stateService: AssemblyTakeoffDataAccessStateServiceInterface, private store: Store) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentSelected),
      withLatestFrom(this.stateService.contentProviders$),
      switchMap(([action, providers]) => {
        return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
      }),
      map((content) => AssemblyTakeoffAction.contentDetailsLoaded({ content }))
    )
  );

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentDetailsLoaded),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturerName,
          },
        })
      )
    )
  );

  assemblyDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentDetailsLoaded),
      map((action) => {
        return AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: {
            assemblyType: action.content.assemblyType,
            assemblyItems: action.content.children,
          },
        });
      })
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState)),
      map(([_, state]) => {
        const line: Partial<EstimateLineItem> = {
          assemblyType: state.assemblyType,
          catalog: <Catalog>state.contentCatalog,
          labor: 0,
          netPrice: 0,
          unitPrice: 0,
          isAssembly: false // Will need to change to true once we add grid with assembly component information
        };
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );
}
