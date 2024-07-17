import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { TrimbleContentExplorerService } from '../../service/trimble-content-explorer-service/trimble-content-explorer.service';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
@Injectable()
export class TrimbleContentExplorerEffects {
  constructor(private actions$: Actions, private trimbleContentExplorerService: TrimbleContentExplorerService) {}

  getExtendedData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.getExtendedData),
      switchMap((action) => {
        return this.trimbleContentExplorerService.getExtendedData(action.topazIds).pipe(
          map((extendedData: any[]) => {
            return TrimbleContentExplorerActions.getExtendedDataSuccess({ extendedData });
          }),
          catchError((error) => {
            return of(TrimbleContentExplorerActions.getExtendedDataFailure({ error }));
          })
        );
      })
    )
  );
}
