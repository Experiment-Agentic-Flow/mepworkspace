import { TakeoffAction, TakeoffActionTypes } from './takeoff.actions';
import {
  AuditTrailRecord,
  TakeoffDataModel,
  TakeoffViewModel,
  CustomSize,
  UniqueTakeoffs,
} from '@hcworkspace/hcui/legacy/takeoff/model';
import { CanvasCommand, CanvasObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export const TAKEOFF_FEATURE_KEY = 'takeoff';

export interface TakeoffState {
  canvasMetrics: any;
  auditTrail: AuditTrailRecord[];
  list: TakeoffViewModel[]; // list of Takeoff; analogous to a sql normalized table
  selectedId?: string | number; // which Takeoff record has been selected
  newRun: TakeoffViewModel;
  canvasCommands?: CanvasCommand[]; // incoming canvas commands
  activeCommand?: CanvasCommand; // currently executing canvas command
  loaded: boolean; // has the Takeoff list been loaded, also provides the busy spinner when loading takeoff
  error?: any; // last none error (if any)
  footerPriceTotal?: number; //sum of secondaryPayload priceTotal
  footerLaborTotal?: number; //sum of secondaryPayload laborTotal
  takeoffSaving: boolean; //provides the busy spinner when saving takeoff
  takeoffDeleting: boolean; //provides the busy spinner when deleting takeoff
  runActive: boolean;
  runValid: boolean;
  isTicksheetCollapsed: boolean; // determines if takeoff list is hidden or not
  uniqueLuckinsTakeoffItems: UniqueTakeoffs[];
  customSize: CustomSize;
}

export const initialTakeoffState: TakeoffState = {
  canvasMetrics: null,
  auditTrail: null,
  list: [],
  newRun: null,
  canvasCommands: [],
  activeCommand: null,
  loaded: false,
  footerPriceTotal: null,
  footerLaborTotal: null,
  takeoffSaving: false,
  takeoffDeleting: false,
  runActive: false,
  runValid: false,
  isTicksheetCollapsed: false,
  uniqueLuckinsTakeoffItems: [],
  customSize: null,
};

export interface TakeoffPartialState {
  readonly [TAKEOFF_FEATURE_KEY]: TakeoffState;
}

export function takeoffReducer(state: TakeoffState = initialTakeoffState, action: TakeoffAction): TakeoffState {
  switch (action.type) {
    case TakeoffActionTypes.TakeoffRecordsLoaded: {
      const canvasMetrics = rehydrateCanvasData(action.payload.canvasRecords);
      const takeoffRecords = rehydrateTakeoffData(action.payload.takeoffRecords);
      const allTakeoffData = buildTakeoffData(action.payload.auditList);

      state = {
        ...state,
        canvasMetrics: canvasMetrics,
        auditTrail: takeoffRecords,
        list: allTakeoffData,
        footerPriceTotal: action.payload.totalPrice,
        footerLaborTotal: action.payload.totalLabor,
        loaded: true,
        runActive: false,
      };

      break;
    }
    case TakeoffActionTypes.UnloadTakeoff: {
      state = {
        ...state,
        list: [],
        canvasMetrics: null,
        auditTrail: null,
        canvasCommands: [],
        activeCommand: null,
        newRun: null,
        loaded: false,
        takeoffSaving: false,
        runActive: false,
      };
      break;
    }
    case TakeoffActionTypes.AddTakeoffCanvasCommand: {
      state = {
        ...state,
        activeCommand: action.payload,
      };
      break;
    }
    case TakeoffActionTypes.ClearTakeoffCanvasCommand: {
      state = {
        ...state,
        activeCommand: null,
      };
      break;
    }
    case TakeoffActionTypes.TakeoffSaved: {
      //const canvasMetrics = rehydrateCanvasData(action.payload.canvasRecords);
      const takeoffRecords = rehydrateTakeoffData(action.payload.takeoffRecords);
      const allTakeoffData = buildTakeoffData(action.payload.auditList);

      state = {
        ...state,
        //canvasMetrics: canvasMetrics,
        auditTrail: takeoffRecords,
        list: allTakeoffData,
        footerPriceTotal: action.payload.totalPrice,
        footerLaborTotal: action.payload.totalLabor,
        loaded: true,
        takeoffSaving: false,
      };

      break;
    }
    case TakeoffActionTypes.SaveTakeoff: {
      state = {
        ...state,
        takeoffSaving: true,
      };

      break;
    }
    case TakeoffActionTypes.TakeoffSetCustomSize: {
      if (state.newRun) {
        const customSizeNew: CustomSize = {
          customSize: action.payload,
        };

        state = {
          ...state,
          customSize: customSizeNew,
        };
      }

      break;
    }

    case TakeoffActionTypes.UpdateNewRunSize: {
      const updatedRun = { ...state.newRun };
      updatedRun.secondaryPayload = { ...state.newRun.secondaryPayload };

      if (updatedRun && updatedRun.secondaryPayload) {
        updatedRun.secondaryPayload.sizeId = action.newCustomSize;
      }

      state = {
        ...state,
        newRun: updatedRun,
        customSize: null,
      };

      break;
    }
    case TakeoffActionTypes.DeleteTakeoff: {
      state = {
        ...state,
        takeoffDeleting: true,
      };

      break;
    }
    case TakeoffActionTypes.TakeoffDeleted: {
      // DEVNOTE: takeoff API returns the notification messaage and the DeleteTakeoff
      //effect renders the success toast
      //const canvasMetrics = rehydrateCanvasData(action.payload.canvasRecords);
      const takeoffRecords = rehydrateTakeoffData(action.payload.takeoffRecords);
      const allTakeoffData = buildTakeoffData(action.payload.auditList);

      state = {
        ...state,
        list: allTakeoffData,
        //canvasMetrics: canvasMetrics,
        auditTrail: takeoffRecords,
        footerPriceTotal: action.payload.totalPrice,
        footerLaborTotal: action.payload.totalLabor,
        takeoffDeleting: false,
      };
      break;
    }
    case TakeoffActionTypes.NewRunStarted: {
      const valid = validateRun(action.payload.secondaryPayload);
      state = {
        ...state,
        newRun: action.payload,
        runActive: true,
        runValid: valid,
      };

      break;
    }
    case TakeoffActionTypes.NewRunUpdated: {
      if (state.newRun) {
        const options = action.options;
        const metrics = action.canvasMetrics;

        const newRun = { ...state.newRun };
        newRun.primaryPayload = metrics ? metrics : newRun.primaryPayload;
        newRun.secondaryPayload = options ? { ...newRun.secondaryPayload, ...options } : newRun.secondaryPayload;
        const valid = validateRun(newRun.secondaryPayload, action.isUkLicense);

        state = {
          ...state,
          newRun: newRun,
          runActive: true,
          runValid: valid,
        };
      }
      break;
    }
    case TakeoffActionTypes.EndNewRun: {
      state = {
        ...state,
        takeoffSaving: true,
      };
      break;
    }
    case TakeoffActionTypes.NewRunEnded: {
      const takeoffRecords = rehydrateTakeoffData(action.payload.takeoffRecords);
      const allTakeoffData = buildTakeoffData(action.payload.auditList);

      state = {
        ...state,
        auditTrail: takeoffRecords,
        list: allTakeoffData,
        footerPriceTotal: action.payload.totalPrice,
        footerLaborTotal: action.payload.totalLabor,
        loaded: true,
        takeoffSaving: false,
        newRun: action.nextRun ? action.nextRun : null,
        runActive: action.nextRun ? true : false,
        runValid: false,
      };
      break;
    }
    case TakeoffActionTypes.NewRunCancelled: {
      state = {
        ...state,
        newRun: null,
        runActive: false,
        runValid: false,
      };

      break;
    }
    case TakeoffActionTypes.UpdateNewRunQuantity: {
      const updatedRun = state.newRun;
      if (updatedRun && updatedRun.secondaryPayload) {
        updatedRun.secondaryPayload.quantity = action.quantity;
        updatedRun.secondaryPayload.userQuantityEdit = false;
      }
      const valid = validateRun(updatedRun.secondaryPayload, action.isUkLicense);
      state = {
        ...state,
        newRun: updatedRun,
        runValid: valid,
      };

      break;
    }
    case TakeoffActionTypes.CollapseTicksheetPanel: {
      state = {
        ...state,
        isTicksheetCollapsed: action.payload,
      };
      break;
    }
    case TakeoffActionTypes.UniqueLuckinsTakeoffItemsLoaded: {
      state = {
        ...state,
        uniqueLuckinsTakeoffItems: [...action.uniqueLuckinsTakeoffItems],
      };
      break;
    }

    case TakeoffActionTypes.NewLuckinsTakeoffItemAdded: {
      state = {
        ...state,
        uniqueLuckinsTakeoffItems: [...state.uniqueLuckinsTakeoffItems, action.takeoffItem],
      };
      break;
    }
  }
  return state;
}

function validateRun(run: AuditTrailRecord, isUkLicense: boolean = false) {
  let valid = false;
  const isItemValid =
    run.takeoffId && run.quantity > 0 && run.systemId && run.picklistId && run.sizeId && run.fittingEntryId;

  if (isUkLicense && isItemValid) {
    //Luckins items are valid only after the price is fetched and unitPrice is not null or undefined
    if (!(run.unitPrice == null) || run.customItem) {
      valid = true;
    }
  } else if (isItemValid) {
    valid = true;
  }
  return valid;
}

//devnote: rehydrate functions achieve string to json object
function rehydrateCanvasData(canvasRecords: string[]) {
  const takeoffData = { objects: [] };
  takeoffData.objects = [];

  if (canvasRecords) {
    canvasRecords.forEach((rec) => {
      const res = JSON.parse(rec);
      takeoffData.objects = takeoffData.objects.concat(res);
    });
  }
  return takeoffData;
}

function rehydrateTakeoffData(takeoffRecords: string[]) {
  const auditTrailData: AuditTrailRecord[] = [];
  if (takeoffRecords) {
    takeoffRecords.forEach((rec) => {
      auditTrailData.push(JSON.parse(rec));
    });
  }
  return auditTrailData;
}

function buildTakeoffData(data: TakeoffDataModel[]): TakeoffViewModel[] {
  const models = new Array<TakeoffViewModel>();

  if (data) {
    data.forEach((takeoff) => {
      const takeoffData = new Array<CanvasObject>();

      if (takeoff.primaryPayload !== 'null') {
        const pp: string[] = JSON.parse(takeoff.primaryPayload);
        if (pp && pp.length > 0) {
          pp.forEach((x) => {
            const pkp = typeof x === 'string'; // limited sample size -- x in never a string
            const foo = typeof x === 'string' ? JSON.parse(x) : x;
            takeoffData.unshift(foo);
          });
        }
      }
      const tvm: TakeoffViewModel = {
        groupId: takeoff.groupId,
        groupOrder: takeoff.groupOrder,
        itemId: takeoff.itemId,
        auditType: takeoff.auditType,
        primaryPayload: takeoffData,
        secondaryPayload: JSON.parse(takeoff.secondaryPayload),
      };
      models.push(tvm);
    });
  }
  return models;
}
