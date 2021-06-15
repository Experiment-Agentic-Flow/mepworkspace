import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';
import { Scale } from '../models/scale-model';
import { Drawing } from '../models/drawing-model';
import { UnitOfMeasure } from '../models/uom-model';
import { ConversionResult, Page } from '../models/conversion-result';
import { UploadRequest } from '../models/upload-request';
import { UploadRequestResponse } from '../models/upload-request-response';
import { findIndex } from 'rxjs/operators';

export const DRAWINGS_FEATURE_KEY = 'drawings';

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

  //Conversion Serverless PoC
  pendingConversions: UploadRequestResponse[],
  conversionResults: ConversionResult[];
  selectedDrawingIds: string[]; // list of drawings selected in the drawing-list
}

export const initialState: DrawingsState = {
  convertingList: [],
  drawingsList: [],
  loaded: false,
  scales: [],
  uoms: [],
  scalesLoaded: false,
  uomsLoaded: false,

  //Conversion Serverless PoC
  pendingConversions: null,
  conversionResults: null,
  selectedDrawingIds: []
};

export function drawingsReducer(state: DrawingsState = initialState, action: DrawingsAction): DrawingsState {
  switch (action.type) {
    // Remove any converting items when ngrx bootstraps (stale data will be restored from local storage otherwise).
    case DrawingsActionTypes.EffectsInit: {
      state = { ...state, convertingList: [] }
      break;
    }
    case DrawingsActionTypes.ConvertDrawing: {
      const updated = [...state.convertingList, <Drawing>{ id: action.convertId, name: action.filename, estimateId: action.estimateId, isConverting: true }]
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
        selectedDrawingScaleId: null,
        selectedDrawingIds: []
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
        selectedId: action.drawingId,
        selectedDrawingScaleId: null
      };
      break;
    }
    case DrawingsActionTypes.ClearSelectedDrawing: {
      state = {
        ...state,
        selectedId: null,
        selectedDrawingScaleId: null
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
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'name', action.newName)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingNameError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'name', action.oldName)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingOrder: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.id, 'order', action.newValue)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingOrderError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.id, 'order', action.oldValue)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingRotation: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.newRotation)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingRotationError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.oldRotation)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingScale: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'scaleId', action.newScale.id)
      }
      break;
    }
    case DrawingsActionTypes.EditDrawingScaleError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'scaleId', action.oldScaleId)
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
    case DrawingsActionTypes.CalibratedScaleSaved: {
      const oldScales = state.scales.filter(d => d.drawingId !== state.selectedId)
      const newScalesList = [...oldScales, action.calibratedScale];
      state = {
        ...state,
        scales: newScalesList,
        selectedDrawingScaleId: action.calibratedScale.id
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
    case DrawingsActionTypes.SelectDrawingIds: {
      state = {
        ...state,
        selectedDrawingIds: action.drawingIds
      };
      break;
    }
    case DrawingsActionTypes.ClearSelectedDrawingIds: {
      state = {
        ...state,
        selectedDrawingScaleId: null,
        selectedDrawingIds: []
      };
      break;
    }

    //Conversion Serverless PoC
    case DrawingsActionTypes.RequestUploadDrawingBatch: {
      state = {
        ...state,
        pendingConversions: null,
        conversionResults: null
      };
      break;
    }

    case DrawingsActionTypes.UploadDrawing: {
      state = {
        ...state,
        pendingConversions: action.response
      };
      break;
    }

    case DrawingsActionTypes.UploadDrawingSuccess: {
      var results = action.uploadedList;
      var updatedConversions: UploadRequestResponse[] = [];

      results.forEach(file => {
        for (var prop in state.pendingConversions) {
          if (Object.prototype.hasOwnProperty.call(state.pendingConversions, prop)) {
            if (state.pendingConversions[prop].sharedUploadUrl === file.url) {
              var updated = state.pendingConversions[prop];
              if (file.ok) {
                updated.uploaded = true;
                updatedConversions.push(updated);
              }
            }

          }
        }
      });

      state = {
        ...state,
        pendingConversions: updatedConversions
      };
      break;

    }

    case DrawingsActionTypes.QueryUploadedDrawingsSuccess: {
      const pages: Page[] = action.drawingUploadStatus;
      if (!pages || pages.length === 0) {
        return state;
      }

      let page = pages[0];
      let conversionId = page.conversionId;

      if (!state.conversionResults) {
        state.conversionResults = [];
      }

      let isConversionDone = pages.length === page.expectedPages;
      let conversionDoneTime = isConversionDone ? getConversionFinishedTime(pages) : undefined;
      let totalConversionSeconds = isConversionDone ? getTotalTimeSeconds(new Date(page.uploaded), new Date(conversionDoneTime)) : -1;

      let conversionResult: ConversionResult = {
        conversionId: page.conversionId,
        converted: isConversionDone,
        drawingId: page.drawingId,
        estimateId: page.estimateId,
        expectedPageCount: page.expectedPages,
        fileName: page.fileName,
        id: page.conversionId,
        modified: conversionDoneTime,
        pageCount: pages.length,
        pages: sortPagesByPageNumber(pages),
        started: page.uploaded,
        storageName: page.storageName,
        totalConversionSeconds: totalConversionSeconds,
        userId: page.userId
      };

      const index = state.conversionResults.findIndex((c) => c.conversionId === conversionId);
      if (index === -1) {
        state.conversionResults.push(conversionResult);
      } else {
        state.conversionResults[index] = conversionResult;
      }

      state = {
        ...state,
        conversionResults: state.conversionResults
      };
      break;
    }

  }
  return state;
}

function getConversionFinishedTime(pages: Page[]) {
  return pages.sort((page1, page2) => { return new Date(page2.modified).getTime() - new Date(page1.modified).getTime() })[0].modified;
}

function sortPagesByPageNumber(pages: Page[]) {
  return pages.sort((page1, page2) => page1.pageNumber > page2.pageNumber ? 1 : -1);
}

function getTotalTimeSeconds(uploaded: Date, finished: Date) {
  return (finished.getTime() - uploaded.getTime()) / 1000;
}

function setProperty<k extends keyof Drawing>(items: Drawing[], id: string, property: k, value: Drawing[k]) {
  const i = items.findIndex(d => d.id === id);
  const newItem = { ...items[i] };
  newItem[property] = value;
  items[i] = newItem;

  return [...items];
}
