import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';

@Injectable()
export class LibraryTakeoffEffects {
  loadDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedTakeoffActions.contentSelected),
      withLatestFrom(this.stateService.contentProviders$),
      switchMap(([action, providers]) => {
        const provider = providers.find((p) => p.contentSearchConfig.providerKey === action.catalog);
        if (!provider) throw new Error('Unrecognized content provider: ' + action.catalog);
        return provider.getContentDetails(action.itemId);
      }),
      concatMap((details) => [
        SharedTakeoffActions.takeoffDetailsLoaded({
          takeoff: <ActiveTakeoff>{
            catalog: details.catalog,
            catalogNumber: details.catalogNumber,
            description: details.itemDescription,
            itemId: details.itemId,
            itemType: details.itemType,
            manufacturer: details.manufacturerName,
          },
        }),
      ])
    )
  );

  constructor(private actions$: Actions, private stateService: LibraryTakeoffDataAccessStateService) {}
}
