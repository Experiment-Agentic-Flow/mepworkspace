import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';
import { DrawingScaleComponent } from '../../../../takeoff/src/lib/components/drawing-scale/drawing-scale.component';

/**
 * Interface for the 'Drawings' data used in
 *  - DrawingsState, and
 *  - drawingsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export class Drawing {
  id: string;
  name: string;
  drawingStatus: string;
  drawingType: string;
  uploaded: string;
  scale: { name: string };
  revisions: any[]
}

export interface DrawingsState {
  list: Drawing[]; // list of Drawings; analogous to a sql normalized table
  selectedId?: string | number; // which Drawings record has been selected
  loaded: boolean; // has the Drawings list been loaded
  error?: any; // last none error (if any)
}

export const initialState: DrawingsState = {
  list: [],
  loaded: false
};

export function drawingsReducer(
  state: DrawingsState = initialState,
  action: DrawingsAction
): DrawingsState {
  switch (action.type) {
    
    case DrawingsActionTypes.DrawingsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
    case DrawingsActionTypes.DrawingLoaded: {
      console.log('DrawingLoaded');
      break;
    }
  }
  return state;
}
