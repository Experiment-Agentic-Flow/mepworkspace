import { TakeoffAction, TakeoffActionTypes, SaveTakeoff } from './takeoff.actions';
import { TakeoffViewModel, TakeoffDataModel } from './models/takeoff-model';
import { CanvasCommand } from './models/canvasCommand';
import { AuditTrailRecord, CanvasObject } from './interfaces/canvasObjects';


/**
 * Interface for the 'Takeoff' data used in
 *  - TakeoffState, and
 *  - takeoffReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface TakeoffState {
  canvasMetrics: any;
  auditTrail: AuditTrailRecord[];
  list: TakeoffViewModel[]; // list of Takeoff; analogous to a sql normalized table
  selectedId?: string | number; // which Takeoff record has been selected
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
}

export const TAKEOFF_FEATURE_KEY = 'takeoff';
export interface TakeoffPartialState {
  readonly [TAKEOFF_FEATURE_KEY]: TakeoffState;
}
export const initialTakeoffState: TakeoffState = {
  canvasMetrics: null,
  auditTrail: null,
  list: [],
  canvasCommands: [],
  activeCommand: null,
  loaded: false,
  footerPriceTotal: null,
  footerLaborTotal: null,
  takeoffSaving: false,
  takeoffDeleting: false,
  runActive: false,
  runValid: false
};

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
        loaded: true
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
        loaded: false
      };
      break;
    }
    case TakeoffActionTypes.AddTakeoffCanvasCommand: {
    //  let activeCommand = state.activeCommand;
      // let newCommandList = [...state.canvasCommands];

      // //if current active command is blocking and incoming command executeImmediately, remove block and set new command
      // if (state.activeCommand && state.activeCommand.blocking && action.payload.executeImmediately) {
      //   activeCommand = action.payload;
      //   newCommandList = newCommandList.slice(1);
      // } //if command isnt to be executed immediately add it to the pending commmands
      // else if (!action.payload.executeImmediately) {
      //   newCommandList.push(action.payload);
      // } else {
      //   //if execute immediately make command the current active
      //   activeCommand = action.payload;
      // }

      // //if no active command pull first from the stack
      // if (!activeCommand && !state.activeCommand) {
      //   activeCommand = newCommandList.length > 0 ? newCommandList[0] : null;
      // }

      state = {
        ...state,
      //  canvasCommands: newCommandList,
        activeCommand: action.payload
      };
      break;
    }
    case TakeoffActionTypes.ClearTakeoffCanvasCommand: {
      //removes item from array by filtering by the command id and returning all items that dont match, filter returns a new array so no mutants
      let activeCommand = state.activeCommand;
      const updatedCommands = state.canvasCommands.filter(item => item.id !== action.payload);
      if (!activeCommand || (activeCommand && activeCommand.id === action.payload)) {
        activeCommand = updatedCommands[0]; // if we cleared the same command as active we need to update active to the next command in queue
      }
      state = {
        ...state,
     //   canvasCommands: updatedCommands,
        activeCommand: null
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
        takeoffSaving: false
      };

      break;
    }
    case TakeoffActionTypes.SaveTakeoff: {
      state = {
        ...state,
        takeoffSaving: true
      };

      break;
    }
    case TakeoffActionTypes.DeleteTakeoff: {
      state = {
        ...state,
        takeoffDeleting: true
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
        takeoffDeleting: false
      };
      break;
    }

    case TakeoffActionTypes.RunStarted: {
      state = {
        ...state,
        runActive: true
      };

      break;
    }
    case TakeoffActionTypes.RunEnded: {
      state = {
        ...state,
        runActive: false
      };

      break;
    }
    case TakeoffActionTypes.RunCancelled: {
      state = {
        ...state,
        runActive: false
      };

      break;
    }



  }
  return state;
}


//devnote: rehydrate functions achieve string to json object
function rehydrateCanvasData(canvasRecords: string[]) {
  const takeoffData = { objects: [] };
  takeoffData.objects = [];

  if (canvasRecords) {
    canvasRecords.forEach(rec => {
      const res = JSON.parse(rec);
      takeoffData.objects = takeoffData.objects.concat(res);
    });
  }
  return takeoffData;
}

function rehydrateTakeoffData(takeoffRecords: string[]) {
  let auditTrailData: AuditTrailRecord[] = [];
  if (takeoffRecords) {
      takeoffRecords.forEach(rec => {
        auditTrailData.push(JSON.parse(rec));
      });
  }
  return auditTrailData;
}

function buildTakeoffData(data: TakeoffDataModel[]): TakeoffViewModel[] {
  const models = new Array<TakeoffViewModel>();

  if (data) {
    data.forEach(takeoff => {
      const takeoffData = new Array<CanvasObject>();

      if (takeoff.primaryPayload !== 'null') {
        const pp: string[] = JSON.parse(takeoff.primaryPayload);
        pp.forEach(x => {
          const pkp = typeof x === 'string';  // limited sample size -- x in never a string
          const foo = typeof x === 'string' ? JSON.parse(x) : x;
          takeoffData.unshift(foo);
        });
      }
      const tvm: TakeoffViewModel = {
        groupId: takeoff.groupId,
        itemId: takeoff.itemId,
        auditType: takeoff.auditType,
        primaryPayload: takeoffData,
        secondaryPayload: JSON.parse(takeoff.secondaryPayload)
      };
      models.push(tvm);
    });
  }
  return models;
}




