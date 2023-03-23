import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY } from 'rxjs';
import { concatMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';

@Injectable()
export class AssemblyTakeoffEffects {
  constructor(private actions$: Actions, private stateService: AssemblyTakeoffDataAccessStateServiceInterface) {}

  loadDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedTakeoffActions.contentSelected),
      withLatestFrom(this.stateService.contentProviders$),
      switchMap(([action, providers]) => {
        const provider = providers.find((p) => p.providerKey === action.catalog);
        return provider ? provider.getContentDetails(action.itemId) : EMPTY;
      }),
      concatMap((details) => {
        return [
          SharedTakeoffActions.takeoffDetailsLoaded({
            takeoff: <ActiveTakeoff>{
              catalog: details.catalog,
              catalogNumber: details.catalogNumber,
              description: details.itemDescription,
              itemId: details.itemId,
              measureType: details.measureType,
              manufacturer: details.manufacturerName,
            },
          }),
        ];
      })
    )
  );
}
