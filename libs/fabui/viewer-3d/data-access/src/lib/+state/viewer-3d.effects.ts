import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as Viewer3DAction from './viewer-3d.actions';
import { Viewer3DService } from '@hcworkspace/fabui/viewer3D/data-access';

@Injectable()
export class Viewer3DEffects {
  getBillOfMaterials$ = createEffect(() =>
    this.actions$.pipe(
      ofType(Viewer3DAction.getBillOfMaterials),
      mergeMap(() =>
        this.viewer3DService.getBillOfMaterials().pipe(
          map((response) => {
            return Viewer3DAction.getBillOfMaterialsSuccess({
              billOfMaterials: response
            });
          }),
          catchError((error) => {
            return of(Viewer3DAction.getBillOfMaterialsFailure({ error }));
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private viewer3DService: Viewer3DService,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {}
}
