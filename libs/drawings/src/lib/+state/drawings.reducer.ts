import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';
import { Scale } from '../models/scale-model';
import { Drawing } from '../models/drawing-model';
import { UnitOfMeasure } from '../models/uom-model';

export interface DrawingsState {
  convertingList: Drawing[];
  drawingsList: Drawing[]; // list of Drawings; analogous to a sql normalized table
  scales: Scale[];
  uoms: UnitOfMeasure[];
  selectedId?: string; // which Drawings record has been selected
  selectedDrawingScaleId?: string; // selected drawing scale
  calibratedDrawingScale?: Scale;
  selectedUoMId?: string;
  loaded: boolean; // has the Drawings list been loaded
  scalesLoaded: boolean;
  uomsLoaded: boolean;
  error?: any; // last none error (if any)
}

export const initialState: DrawingsState = {
  convertingList: [],
  drawingsList: [],
  loaded: false,
  scales: [],
  uoms: [],
  scalesLoaded: false,
  uomsLoaded: false
};

export function drawingsReducer(state: DrawingsState = initialState, action: DrawingsAction): DrawingsState {
  switch (action.type) {
    // Remove any converting items when ngrx bootstraps (stale data will be restored from local storage otherwise).
    case DrawingsActionTypes.EffectsInit: {
      state = { ...state, convertingList: [] }
      break;
    }
    case DrawingsActionTypes.LoadDrawings: {
      state = {
        ...state,
        loaded: false
      }
      break;
    }
    case DrawingsActionTypes.ConvertDrawing: {
      const updated = [...state.convertingList, <Drawing>{ id: action.convertId, name: action.filename, jobId: action.estimateId, isConverting: true }]
      state = {
        ...state,
        convertingList: updated
      };
      break;
    }
    case DrawingsActionTypes.ConvertDrawingSuccess: {
      state = {
        ...state,
        convertingList: state.convertingList.filter((drawing) => drawing.id !== action.convertId)
      };
      break;
    }
    case DrawingsActionTypes.ConvertDrawingError: {
      state = {
        ...state,
        convertingList: state.convertingList.filter((drawing) => drawing.id !== action.convertId)
      };
      break;
    }
    case DrawingsActionTypes.LoadDrawings: {
      state = {
        ...state,
        loaded: false
      };
      break;
    }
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
    case DrawingsActionTypes.EditDrawingScale: {
      state = {
        ...state,
        drawingsList: setDrawingScale(state.drawingsList, action.drawingId, action.newScale)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingScaleError: {
      state = {
        ...state,
        drawingsList: setDrawingScale(state.drawingsList, action.drawingId, action.oldScale)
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
    case DrawingsActionTypes.SetCalibratedDrawingScale: {
      state = {
        ...state,
        calibratedDrawingScale: action.calibratedScale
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

function setDrawingScale(drawings: Drawing[], drawingId: string, scale: Scale)  {
  const i = drawings.findIndex(d => d.id === drawingId);
  const newDrawing = { ...drawings[i], scale: scale };

  drawings[i] = newDrawing;

  return [ ...drawings ];
}
