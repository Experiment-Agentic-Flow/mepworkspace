import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, of, switchMap } from "rxjs";
import { TrimbleContentExplorerService } from "../../service/trimble-content-explorer-service/trimble-content-explorer.service";
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(private actions$: Actions, private trimbleContentExplorerService: TrimbleContentExplorerService) {}

  getCustomData$ = createEffect(() =>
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
