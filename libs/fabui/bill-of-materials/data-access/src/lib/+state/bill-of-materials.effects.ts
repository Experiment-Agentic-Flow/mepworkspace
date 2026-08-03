import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs';
import { BillOfMaterialsService } from '../bill-of-materials.service';
import { BillOfMaterialsActions } from './bill-of-materials.actions';

/**
 * Maps COMMAND actions onto the remote viewer controller (via BillOfMaterialsService).
 * Non-dispatching: commands never produce new actions, which - together with the
 * reducer only writing state on NOTIFICATION actions - prevents host<->viewer loops.
 */
@Injectable()
export class BillOfMaterialsEffects {
  private readonly actions$ = inject(Actions);
  private readonly viewer = inject(BillOfMaterialsService);

  readonly commands$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          BillOfMaterialsActions.setSelection,
          BillOfMaterialsActions.addToSelection,
          BillOfMaterialsActions.clearSelection,
          BillOfMaterialsActions.colorize,
          BillOfMaterialsActions.resetColors,
          BillOfMaterialsActions.resetAllColors,
          BillOfMaterialsActions.setVisibility,
          BillOfMaterialsActions.setModelOpacity,
          BillOfMaterialsActions.setModelConfig,
          BillOfMaterialsActions.setDisplayOptions,
          BillOfMaterialsActions.loadModel,
          BillOfMaterialsActions.unloadModel,
          BillOfMaterialsActions.fitToView,
          BillOfMaterialsActions.fitToSelection
        ),
        tap((action) => {
          switch (action.type) {
            case BillOfMaterialsActions.setSelection.type:
              this.viewer.setSelection(action.refs);
              break;
            case BillOfMaterialsActions.addToSelection.type:
              this.viewer.addToSelection(action.refs);
              break;
            case BillOfMaterialsActions.clearSelection.type:
              this.viewer.clearSelection();
              break;
            case BillOfMaterialsActions.colorize.type:
              this.viewer.colorize(action.refs, action.material);
              break;
            case BillOfMaterialsActions.resetColors.type:
              this.viewer.resetColors(action.refs);
              break;
            case BillOfMaterialsActions.resetAllColors.type:
              this.viewer.resetAllColors();
              break;
            case BillOfMaterialsActions.setVisibility.type:
              this.viewer.setVisibility(action.refs, action.visible);
              break;
            case BillOfMaterialsActions.setModelOpacity.type:
              this.viewer.setModelOpacity(action.modelId, action.opacity);
              break;
            case BillOfMaterialsActions.setModelConfig.type:
              this.viewer.setModelConfig(action.modelId, action.config);
              break;
            case BillOfMaterialsActions.setDisplayOptions.type:
              this.viewer.setDisplayOptions(action.options);
              break;
            case BillOfMaterialsActions.loadModel.type:
              this.viewer.loadModel(action.modelId, action.opts);
              break;
            case BillOfMaterialsActions.unloadModel.type:
              this.viewer.unloadModel(action.modelId);
              break;
            case BillOfMaterialsActions.fitToView.type:
              this.viewer.fitToView(action.target, action.opts);
              break;
            case BillOfMaterialsActions.fitToSelection.type:
              this.viewer.fitToSelection();
              break;
          }
        })
      ),
    { dispatch: false }
  );
}
