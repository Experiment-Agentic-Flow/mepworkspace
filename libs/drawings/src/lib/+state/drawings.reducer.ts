import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';

/**
 * Interface for the 'Drawings' data used in
 *  - DrawingsState, and
 *  - drawingsReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Drawing {
  id: string;
  name: string;
  drawingStatus: string;
  drawingType: string;
  uploaded: string;
  scale: { name: string };
  revisions: any[];
  jobId: string;

  deleted: boolean;
}

export interface DrawingsState {
  drawingsList: Drawing[]; // list of Drawings; analogous to a sql normalized table
  selectedId?: string; // which Drawings record has been selected
  loaded: boolean; // has the Drawings list been loaded
  error?: any; // last none error (if any)
}

export const initialState: DrawingsState = {
  drawingsList: [],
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
        drawingsList: action.payload,
        loaded: true
      };
      break;
    }
    case DrawingsActionTypes.SelectDrawing: {
      state = {
        ...state,
        selectedId: action.drawingId
      };
      break;
    }
    case DrawingsActionTypes.ClearSelectedDrawing: {
      state = {
        ...state,
        selectedId: null
      };
      break;
    }
      
    case DrawingsActionTypes.DeleteDrawing: {

      state = {
        ...state,
        drawingsList: state.drawingsList.filter(d => d.id !== action.drawingId)
      };
      break;
    }
      
    case DrawingsActionTypes.EditDrawingName: {
      state = {
        ...state,
        drawingsList: setDrawingName(state.drawingsList, action.drawingId, action.newName)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingNameError: {
      state = {
        ...state,
        drawingsList: setDrawingName(state.drawingsList, action.drawingId, action.oldName)
      }
      break;
    }
  }
  return state;
}

function setDrawingName(drawings: Drawing[], drawingId: string, name: string)  {
  const i = drawings.findIndex(d => d.id === drawingId);
  const newDrawing = { ...drawings[i], name: name };

  drawings[i] = newDrawing;

  return [ ...drawings ];
}
