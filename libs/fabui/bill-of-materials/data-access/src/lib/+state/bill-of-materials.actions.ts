import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  Fab3DDisplayOptions,
  Fab3DEntityRef,
  Fab3DMaterial,
  Fab3DModelConfig,
  Fab3DSelectionRef,
} from '../fab-3d-viewer-contract';

/**
 * Viewer-3D actions, split into two disjoint families to prevent feedback loops:
 *  - COMMANDS (host -> viewer): handled by effects -> BillOfMaterialsService -> controller.
 *    They NEVER write selection state.
 *  - NOTIFICATIONS (viewer -> host): dispatched by BillOfMaterialsService from element
 *    events. They write state but NEVER call the controller.
 */
export const BillOfMaterialsActions = createActionGroup({
  source: 'Viewer3D',
  events: {
    // -- commands --
    'Set Selection': props<{ refs: Fab3DEntityRef[] }>(),
    'Add To Selection': props<{ refs: Fab3DEntityRef[] }>(),
    'Clear Selection': emptyProps(),
    Colorize: props<{ refs: Fab3DEntityRef[]; material: Fab3DMaterial }>(),
    'Reset Colors': props<{ refs: Fab3DEntityRef[] }>(),
    'Reset All Colors': emptyProps(),
    'Set Visibility': props<{ refs: Fab3DEntityRef[]; visible: boolean }>(),
    'Set Model Opacity': props<{ modelId: string; opacity: number }>(),
    'Set Model Config': props<{ modelId: string; config: Fab3DModelConfig }>(),
    'Set Display Options': props<{ options: Fab3DDisplayOptions }>(),
    'Load Model': props<{ modelId: string; opts?: { fitToView?: boolean } }>(),
    'Unload Model': props<{ modelId: string }>(),
    'Fit To View': props<{ target?: string | Fab3DEntityRef[]; opts?: { tightness?: number } }>(),
    'Fit To Selection': emptyProps(),

    // -- notifications --
    'Viewer Ready': props<{ apiVersion: string }>(),
    'Viewer Selection Changed': props<{ refs: Fab3DSelectionRef[] }>(),
    'Model Loaded': props<{ modelId: string }>(),
    'Model Unloaded': props<{ modelId: string }>(),
    'Model Error': props<{ modelId: string; error: string }>(),
    /** Remote controller disposed (fab3d:disposed) - viewer state is reset. */
    'Viewer Disposed': emptyProps(),
    /** Host detached from the element (component destroyed) - viewer state is reset. */
    'Viewer Detached': emptyProps(),
    /** Strict contract handshake failed - the controller was NOT bound. */
    'Viewer Incompatible': props<{ hostVersion: string; remoteVersion: string }>(),
  },
});
