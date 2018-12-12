import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';
import { Scale } from '../models/scale-model';
import { Drawing } from '../models/drawing-model';
import { UnitOfMeasure } from '../models/uom-model';

/**
 * Interface for the 'Drawings' data used in
 *  - DrawingsState, and
 *  - drawingsReducer
 *
 *  Note: replace if already defined in another module
 */



export interface DrawingsState {
  list: Drawing[]; // list of Drawings; analogous to a sql normalized table
  conversions: Drawing[];
  scales: Scale[];
  uoms: UnitOfMeasure[];
  selectedId?: string; // which Drawings record has been selected
  selectedDrawingScaleId?: string; // selected drawing scale
  selectedUoMId?: string;
  loaded: boolean; // has the Drawings list been loaded
  scalesLoaded: boolean;
  uomsLoaded: boolean;
  error?: any; // last none error (if any)
}

export const initialState: DrawingsState = {
  list: [],
  conversions: [],
  scales: [],
  uoms: [],
  loaded: false,
  scalesLoaded: false,
  uomsLoaded: false
};

export function drawingsReducer(state: DrawingsState = initialState, action: DrawingsAction): DrawingsState {
  switch (action.type) {
    case DrawingsActionTypes.ConvertDrawing: {
      state = {
        ...state,
        loaded: true
      };
      const drawingForConversion = <Drawing>{ id: action.drawingId, name: action.filename, jobId: action.estimateId, isConverting: true };
      state.conversions.push(drawingForConversion);
      break;
    }
    case DrawingsActionTypes.ConvertDrawingSuccess: {
      state = {
        ...state,
        conversions: state.conversions.filter((drawing) => drawing.id !== action.drawingId)
      };
      break;
    }
    case DrawingsActionTypes.ConvertDrawingError: {
      state = {
        ...state,
        conversions: state.conversions.filter((drawing) => drawing.id !== action.drawingId)
      };
      break;
    }
    case DrawingsActionTypes.DrawingsLoaded: {
      state = {
        ...state,
        list: action.payload,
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
    case DrawingsActionTypes.EditDrawingName: {
      state = {
        ...state,
        list: setDrawingName(state.list, action.drawingId, action.newName)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingNameError: {
      state = {
        ...state,
        list: setDrawingName(state.list, action.drawingId, action.oldName)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingScale: {
      state = {
        ...state,
        list: setDrawingScale(state.list, action.drawingId, action.newScale)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingScaleError: {
      state = {
        ...state,
        list: setDrawingScale(state.list, action.drawingId, action.oldScale)
      }
      break;
    }
    case DrawingsActionTypes.DrawingScalesLoaded: {
      state = {
        ...state,
        scales: action.payload,
        scalesLoaded: true
      };
      break;
    }
    case DrawingsActionTypes.SelectDrawingScale: {
      state = {
        ...state,
        selectedDrawingScaleId: action.scaleId
      };
      break;
    }
    case DrawingsActionTypes.UnitsOfMeasurementLoaded: {
      state = {
        ...state,
        uoms: action.payload,
        scalesLoaded: true
      };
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

function setDrawingScale(drawings: Drawing[], drawingId: string, scale: any)  {
  const i = drawings.findIndex(d => d.id === drawingId);
  const newDrawing = { ...drawings[i], scale: scale };

  drawings[i] = newDrawing;

  return [ ...drawings ];
}
