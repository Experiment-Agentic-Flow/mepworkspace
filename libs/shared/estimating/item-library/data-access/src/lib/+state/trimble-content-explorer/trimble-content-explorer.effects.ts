import { Injectable } from "@angular/core";
import { ContentListManagementService } from "@hcworkspace/shared/content/list-management/data-access";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { catchError, map, of, switchMap } from "rxjs";
import { TrimbleContentExplorerService } from "../../service/trimble-content-explorer-service/trimble-content-explorer.service";

@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(private actions$: Actions, private trimbleContentExplorerService: TrimbleContentExplorerService) { }

  loadCustomData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.getCustomData),
      switchMap((action) => {
        return this.trimbleContentExplorerService.getCustomData(action.topazIds).pipe(
          map((customData: any[]) => {
            return TrimbleContentExplorerActions.getCustomDataSuccess({ customData });
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.getCustomDataFailure({ error }));
          })
        );
      })
    )
  );
}
