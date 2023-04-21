import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';

@Injectable()
export class AssemblyTakeoffEffects {
  constructor(private actions$: Actions, private stateService: AssemblyTakeoffDataAccessStateServiceInterface) {}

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
          takeoff: <ActiveTakeoff>{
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
      map((action) =>
        AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: {
            assemblyType: action.content.assemblyType,
          },
        })
      )
    )
  );
}
