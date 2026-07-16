import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs';
import { Viewer3DService } from '../viewer-3d.service';
import { Viewer3DActions } from './viewer-3d.actions';

/**
 * Maps COMMAND actions onto the remote viewer controller (via Viewer3DService).
 * Non-dispatching: commands never produce new actions, which - together with the
 * reducer only writing state on NOTIFICATION actions - prevents host<->viewer loops.
 */
@Injectable()
export class Viewer3DEffects {
  private readonly actions$ = inject(Actions);
  private readonly viewer = inject(Viewer3DService);

  readonly commands$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          Viewer3DActions.setSelection,
          Viewer3DActions.addToSelection,
          Viewer3DActions.clearSelection,
          Viewer3DActions.colorize,
          Viewer3DActions.resetColors,
          Viewer3DActions.resetAllColors,
          Viewer3DActions.setVisibility,
          Viewer3DActions.setModelOpacity,
          Viewer3DActions.setModelConfig,
          Viewer3DActions.setDisplayOptions,
          Viewer3DActions.loadModel,
          Viewer3DActions.unloadModel,
          Viewer3DActions.fitToView,
          Viewer3DActions.fitToSelection,
        ),
        tap((action) => {
          switch (action.type) {
            case Viewer3DActions.setSelection.type:
              this.viewer.setSelection(action.refs);
              break;
            case Viewer3DActions.addToSelection.type:
              this.viewer.addToSelection(action.refs);
              break;
            case Viewer3DActions.clearSelection.type:
              this.viewer.clearSelection();
              break;
            case Viewer3DActions.colorize.type:
              this.viewer.colorize(action.refs, action.material);
              break;
            case Viewer3DActions.resetColors.type:
              this.viewer.resetColors(action.refs);
              break;
            case Viewer3DActions.resetAllColors.type:
              this.viewer.resetAllColors();
              break;
            case Viewer3DActions.setVisibility.type:
              this.viewer.setVisibility(action.refs, action.visible);
              break;
            case Viewer3DActions.setModelOpacity.type:
              this.viewer.setModelOpacity(action.modelId, action.opacity);
              break;
            case Viewer3DActions.setModelConfig.type:
              this.viewer.setModelConfig(action.modelId, action.config);
              break;
            case Viewer3DActions.setDisplayOptions.type:
              this.viewer.setDisplayOptions(action.options);
              break;
            case Viewer3DActions.loadModel.type:
              this.viewer.loadModel(action.modelId, action.opts);
              break;
            case Viewer3DActions.unloadModel.type:
              this.viewer.unloadModel(action.modelId);
              break;
            case Viewer3DActions.fitToView.type:
              this.viewer.fitToView(action.target, action.opts);
              break;
            case Viewer3DActions.fitToSelection.type:
              this.viewer.fitToSelection();
              break;
          }
        }),
      ),
    { dispatch: false },
  );
}
