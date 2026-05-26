import { Injectable } from '@angular/core';
import { Viewer3DService } from '@hcworkspace/fabui/viewer3D/data-access';
import { Actions } from '@ngrx/effects';

@Injectable()
export class Viewer3DEffects {
  // TODO: Drop...
  // getBillOfMaterials$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(Viewer3DAction.getBillOfMaterials),
  //     mergeMap(() =>
  //       this.viewer3DService.getBillOfMaterials().pipe(
  //         map((response) => {
  //           return Viewer3DAction.getBillOfMaterialsSuccess({
  //             billOfMaterials: response,
  //           });
  //         }),
  //         catchError((error) => {
  //           return of(Viewer3DAction.getBillOfMaterialsFailure({ error }));
  //         })
  //       )
  //     )
  //   )
  // );

  constructor(
    private actions$: Actions,
    private viewer3DService: Viewer3DService
  ) {}
}
