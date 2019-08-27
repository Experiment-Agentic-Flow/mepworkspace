import { TakeoffAction, TakeoffActionTypes } from './takeoff.actions';
import { TakeoffViewModel } from './models/takeoff-model';
import { CanvasCommand } from './models/canvasCommand';
import { AuditTrailRecord } from './interfaces/canvasObjects';
import notify from 'devextreme/ui/notify';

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
  loaded: boolean; // has the Takeoff list been loaded
  error?: any; // last none error (if any)
  footerPriceTotal?: number; //sum of secondaryPayload priceTotal
  footerLaborTotal?: number; //sum of secondaryPayload laborTotal
}

export const initialTakeoffState: TakeoffState = {
  canvasMetrics: null,
  auditTrail: null,
  list: [],
  canvasCommands: [],
  activeCommand: null,
  loaded: false,
  footerPriceTotal: null,
  footerLaborTotal: null
};

export function takeoffReducer(state: TakeoffState = initialTakeoffState, action: TakeoffAction): TakeoffState {
  switch (action.type) {
    case TakeoffActionTypes.TakeoffLoaded: {
      const canvasMetrics = combineCanvasMetrics(action.payload);
      const auditTrail = combineAuditTrail(action.payload);
      const { sumPriceTotal, sumLaborTotal } = getFooterTotalsOnLoad(action.payload);
      state = {
        ...state,
        list: action.payload,
        canvasMetrics: canvasMetrics,
        auditTrail: auditTrail,
        footerPriceTotal: sumPriceTotal,
        footerLaborTotal: sumLaborTotal,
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
      let activeCommand = state.activeCommand;
      let newCommandList = [...state.canvasCommands];

      //if current active command is blocking and incoming command executeImmediately, remove block and set new command
      if (state.activeCommand && state.activeCommand.blocking && action.payload.executeImmediately) {
        activeCommand = action.payload;
        newCommandList = newCommandList.slice(1);
      } //if command isnt to be executed immediately add it to the pending commmands
      else if (!action.payload.executeImmediately) {
        newCommandList.push(action.payload);
      } else {
        //if execute immediately make command the current active
        activeCommand = action.payload;
      }

      //if no active command pull first from the stack
      if (!activeCommand && !state.activeCommand) {
        activeCommand = newCommandList.length > 0 ? newCommandList[0] : null;
      }

      state = {
        ...state,
        canvasCommands: newCommandList,
        activeCommand: activeCommand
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
        canvasCommands: updatedCommands,
        activeCommand: activeCommand
      };
      break;
    }
    case TakeoffActionTypes.SaveTakeoff: {
      const existingIdx = state.list.findIndex(x => x.itemId === action.payload.itemId);
      const takeoff = state.list[existingIdx];

      if (takeoff) {
        const updatedTakeoff: TakeoffViewModel = {
          ...takeoff
        };

        // need to create a new object for either primary or secondary payload if they don't exist on the existing takeoff
        // if they do exist need to update secondary payload (audit trail) with the quantity from action.counts
        // move all this to the API, issue an update or save and then add the updated object to the array.
        updatedTakeoff.primaryPayload = action.payload.primaryPayload
          ? action.payload.primaryPayload.slice(0)
          : updatedTakeoff.primaryPayload;
          //devnote: only count and length annotations have a secondary payload;
          //notes, shapes carry a null secondary payload
        if (updatedTakeoff.secondaryPayload) {
          updatedTakeoff.secondaryPayload = action.payload.secondaryPayload
            ? { ...action.payload.secondaryPayload }
            : updatedTakeoff.secondaryPayload;
          if (action.counts) {
            updatedTakeoff.secondaryPayload.quantity = action.counts.countedLength
              ? roundTo(action.counts.countedLength, 2)
              : roundTo(action.counts.countedCount, 2);

            updatedTakeoff.secondaryPayload.userQuantityEdit = false;
          }
          updatedTakeoff.secondaryPayload.priceTotal = roundTo(updatedTakeoff.secondaryPayload.unitPrice * updatedTakeoff.secondaryPayload.quantity, 2);
          updatedTakeoff.secondaryPayload.laborTotal = roundTo(updatedTakeoff.secondaryPayload.unitLabor * updatedTakeoff.secondaryPayload.quantity, 3);
          action.payload.primaryPayload = updatedTakeoff.primaryPayload;
          action.payload.secondaryPayload = updatedTakeoff.secondaryPayload;
        }
        const list = [...state.list];
        list[existingIdx] = updatedTakeoff;

        const canvasMetrics = combineCanvasMetrics(list);
        const auditTrail = combineAuditTrail(list);
        const { sumPriceTotal, sumLaborTotal } = getFooterTotals(list);

        state = {
          ...state,
          list: list,
          canvasMetrics: canvasMetrics,
          auditTrail: auditTrail,
          footerPriceTotal: sumPriceTotal,
          footerLaborTotal: sumLaborTotal,
          loaded: true
        };
        break;
      } else {
        const newlist = [...state.list];
        //devnote: 1.  we have to unshift typescript syntax here (adds the record to the top of the array vs typescript push or the old
        //reducer that used and now replaced below (list: [...state.list, action.payload]) which also pushes the record to the
        //to the bottom of the array
        //2.  this unshift allows our ticksheet grid to have its newly added rows go to the the top of the grid/zeroth row and not get
        //lost at the bottom which made it confusing for our add new row speed of entry initiative
        //that copies prepopulates the system with the system from the previous row
        newlist.unshift(action.payload);
        const canvasMetrics = combineCanvasMetrics(newlist);
        const auditTrail = combineAuditTrail(newlist);
        state = {
          ...state,
          list: newlist,
          canvasMetrics: canvasMetrics,
          auditTrail: auditTrail
        };
        break;
      }
    }
    case TakeoffActionTypes.TakeoffDeleted: {
      const existingIdx = state.list.findIndex(x => x.itemId === action.payload.payload.groupId);
      const existingTakeoff = [...state.list];

      if(existingIdx >= 0) { 
        // This action triggers twice on deletion, once before and once after the item is deleted.  
        // This check only displays the message once, when we have the item to be deleted info.
        let curPayload = existingTakeoff[existingIdx].secondaryPayload;

        if (curPayload) {
          let size = curPayload.sizeId;
          let itemName = curPayload.itemName;
          
          if(curPayload.type == "length"){
            notify(size + ' ' + itemName + ' successfully removed from takeoff.', 'success', 2000);
          }
          else if(curPayload.type == "count"){
            notify(itemName + ', size ' + size + ' successfully removed from takeoff.', 'success', 2000);
          }
        }
      }

      if (existingIdx !== -1) {
        existingTakeoff.splice(existingIdx, 1);
      }

      const canvasMetrics = combineCanvasMetrics(existingTakeoff);
      const auditTrail = combineAuditTrail(existingTakeoff);

      const { sumPriceTotal, sumLaborTotal } = getFooterTotals(existingTakeoff);

      state = {
        ...state,
        list: existingTakeoff,
        canvasMetrics: canvasMetrics,
        auditTrail: auditTrail,
        footerPriceTotal: sumPriceTotal,
        footerLaborTotal: sumLaborTotal
      };
      
    }
  }
  return state;
}

function roundTo(n, digits) {
  let negative = false;
  if (!digits) {
    digits = 0;
  }
  if (n < 0) {
    negative = true;
    n = n * -1;
  }
  const multiplicator = Math.pow(10, digits);
  n = parseFloat((n * multiplicator).toFixed(11));
  n = (Math.round(n) / multiplicator).toFixed(digits);
  if (negative) {
    n = (n * -1).toFixed(digits);
  }
  return n;
}

//devnote: secondarypayload doesn't always have priceTotal or laborTotal attrbutes when totals are called, thus the ternary for null
//check on both secondarypayload and priceTotal and laborTotal here
function getFooterTotals(list: TakeoffViewModel[]) {
  let sumPriceTotal = 0.00;
  let sumLaborTotal = 0.000;
  if (list.length > 0) {
    // creates an array of the priceTotal attribute then sums it, http://www.ravikumargupta.com/2017/06/sum-of-array-of-numbers-in-typescript.html
    const priceTotalList = list.map(i => i.secondaryPayload ? i.secondaryPayload.priceTotal ? i.secondaryPayload.priceTotal : 0.00 : 0.00);
    sumPriceTotal = roundTo(priceTotalList.reduce((a, b) => Number(a) + Number(b), 0), 2);
    //creates an array of the laborTotal attribute then sums it
    const laborTotalList = list.map(i => i.secondaryPayload ? i.secondaryPayload.laborTotal ? i.secondaryPayload.laborTotal : 0.00 : 0.00);
    sumLaborTotal = roundTo(laborTotalList.reduce((a, b) => Number(a) + Number(b), 0), 3);

  }
  return { sumPriceTotal, sumLaborTotal };
}

function getFooterTotalsOnLoad(payload: TakeoffViewModel[]) {
  const list = payload;

  let sumPriceTotal = 0.00;
  let sumLaborTotal = 0.000;
  if (list.length > 0) {
    const priceTotalList = list.map(i => i.secondaryPayload ? i.secondaryPayload.priceTotal ? i.secondaryPayload.priceTotal : 0.00 : 0.00);
    sumPriceTotal = roundTo(priceTotalList.reduce((a, b) => Number(a) + Number(b), 0), 2);

    const laborTotalList = list.map(i => i.secondaryPayload ? i.secondaryPayload.laborTotal ? i.secondaryPayload.laborTotal : 0.00 : 0.00);
    sumLaborTotal = roundTo(laborTotalList.reduce((a, b) => Number(a) + Number(b), 0), 3);

  }
  return { sumPriceTotal, sumLaborTotal };


}

function combineCanvasMetrics(allTakeoff: TakeoffViewModel[]) {
  const takeoffData = { objects: [] };
  takeoffData.objects = [];
  for (const obj of allTakeoff) {
    if (obj.primaryPayload && obj.primaryPayload.length > 0)
      takeoffData.objects = takeoffData.objects.concat(obj.primaryPayload);
  }
  return takeoffData;
}

function combineAuditTrail(allTakeoff: TakeoffViewModel[]) {
  let combinedAuditTrail: AuditTrailRecord[] = [];
  combinedAuditTrail = [];
  for (const obj of allTakeoff) {
    if (obj.secondaryPayload && obj.secondaryPayload.id) {
      combinedAuditTrail.push(obj.secondaryPayload);
    }
  }
  return combinedAuditTrail;

}


