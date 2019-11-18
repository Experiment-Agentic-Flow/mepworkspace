import { CanvasAction, CanvasActionTypes } from './canvas.actions';

export const CANVAS_FEATURE_KEY = 'canvas';

/**
 * Interface for the 'Canvas' data used in
 *  - CanvasState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface CanvasState {
  list: Entity[]; // list of Canvas; analogous to a sql normalized table
  selectedId?: string | number; // which Canvas record has been selected
  loaded: boolean; // has the Canvas list been loaded
  error?: any; // last none error (if any)
}

export interface CanvasPartialState {
  readonly [CANVAS_FEATURE_KEY]: CanvasState;
}

export const initialCanvasState: CanvasState = {
  list: [],
  loaded: false
};

export function canvasReducer(state: CanvasState = initialCanvasState, action: CanvasAction): CanvasState {
  switch (action.type) {
    case CanvasActionTypes.CanvasLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
