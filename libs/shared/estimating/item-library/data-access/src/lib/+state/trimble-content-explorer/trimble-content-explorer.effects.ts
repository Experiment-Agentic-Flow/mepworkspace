import { Injectable } from "@angular/core";
import { ContentListManagementService } from "@hcworkspace/shared/content/list-management/data-access";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { catchError, map, of, switchMap } from "rxjs";
import { CustomTopazData } from "@hcworkspace/shared/content/list-management/model";

@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(private actions$: Actions, private contentListService: ContentListManagementService) { }

  loadCustomData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.loadCustomData),
      switchMap((action) => {
        return this.contentListService.loadCustomData(action.topazIds).pipe(
          map((customData: any[]) => {
            return TrimbleContentExplorerActions.loadCustomDataSuccess({ customData });
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.loadCustomDataFailure({ error }));
          })
        );
      })
    )
  );

  saveCustomData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.saveCustomData),
      switchMap((action) => {
        return this.contentListService.saveCustomData(action.customData).pipe(
          map((customData: CustomTopazData) => {
            return TrimbleContentExplorerActions.saveCustomDataSuccess({ customData });
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.saveCustomDataFailure({ error }));
          })
        );
      })
    )
  );
}
