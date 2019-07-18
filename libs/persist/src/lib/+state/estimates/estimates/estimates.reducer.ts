import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and
 *  - estimatesReducer
 *
 *  Note: replace if already defined in another module
 */

export enum MeasurementSystem {
  UsScale = "US customary units (feet, inches)",
  MetricScale = "Metric (centimeters, meters)"
}

export enum LaborUnits
{
  TrimbleLabor = "Trimble Labor",
}

export const ESTIMATE_FEATURE_KEY = 'estimates';
export interface EstimatePartialState {
  readonly [ESTIMATE_FEATURE_KEY]: EstimatesState;
}
export interface Estimate {
  id: string; //uniqueid
  name: string;
  isDeleted: boolean;
  projectId: string;
  estimateid: string;   // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
  firstDrawingThumbUri?: string;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  priceUpdateAvailable: Boolean;
  datePriceUpdateAvailable: Date;
}



// this model is used to bind the data to the edit and create estimate form
export class EstimateViewModel implements Estimate {

  constructor(user: string) {
    this.name = '';
    this.estimatorName = user;
    this.laborUnits = LaborUnits.TrimbleLabor;
  }

  id: string; //uniqueid
  name: string;
  isDeleted: boolean;
  projectId: string;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
  firstDrawingThumbUri?: string;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  datePriceUpdateAvailable: Date;
  priceUpdateAvailable: Boolean
}

export class DuplicateEstimateViewModel {
  originalId: string;
  name: string; // name of the new estimate
  systems: boolean;
  closeout: boolean;
  laborColumn: boolean;
  duplicate: boolean;

  constructor(id: string) {
    this.originalId = id;
    this.name = '';
    this.systems = true;
    this.closeout = true;
    this.laborColumn = true;
  }
};


export interface EstimatesState {
  estimateList: Estimate[]; // list of Estimates; analogous to a sql normalized table
  selectedId?: string; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: any; // last none error (if any) 
}

export const initialStateEst: EstimatesState = {
  estimateList: [],
  loaded: false,
  selectedId: null
};

export function estimatesReducer(
  state: EstimatesState = initialStateEst,
  action: EstimatesAction
): EstimatesState {
  switch (action.type) {
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        estimateList: action.payload,
        loaded: true
      };
      break;
    }
    case EstimatesActionTypes.EstimateFirstDrawingLoaded: {
      const index = state.estimateList.findIndex(estimate => estimate.id === action.drawing.estimateId);
      const estimateList = [...state.estimateList];
      estimateList[index] = { ...estimateList[index], firstDrawingThumbUri: action.drawing.thumbnailPath  };

      state = { ...state, estimateList };
      break;
    }
    case EstimatesActionTypes.EstimateCreated: {
      state = {
        ...state,
        estimateList: [...state.estimateList, action.payload],
        selectedId: action.payload.id
      };
      break;
    }
    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
        selectedId: action.id
      };
      break;
    }
    case EstimatesActionTypes.EstimateDeleted: {
      const index = state.estimateList.findIndex(estimate => estimate.id === action.id);
      const oldEstimates = [...state.estimateList];
      oldEstimates.splice(index, 1);
      
      state = {
        ...state,
        selectedId: null,
        estimateList: oldEstimates,
      };
      break;
    }

    case EstimatesActionTypes.EstimateDuplicated: {
      state = {
        ...state,
        estimateList: [...state.estimateList, action.duplicateEstimate],
        selectedId: action.duplicateEstimate.id
      };
      break;
    }

    case EstimatesActionTypes.EditEstimate: {
      const targetEstimateIndex = state.estimateList.findIndex(x => x.id === action.payload.id);
      const estimate = state.estimateList[targetEstimateIndex];
      const updatedEstimate = {
        ...estimate,
        ...action.payload
      };

      const estimatelist = [...state.estimateList];
      estimatelist[targetEstimateIndex] = updatedEstimate;

      state = {
        ...state,
        estimateList: estimatelist,
      };
      break;
    }
    case EstimatesActionTypes.LoadEstimateSuccess: {
      
      state = {
        ...state,
        //selectedId: state.selectedId === action.payload.id ? action.payload.id : state.selectedId,
        estimateList: [...state.estimateList]
      };

      const index = state.estimateList.findIndex(estimate => estimate.id === action.payload.id);
      state.estimateList.splice(index, 1, action.payload);
      break;
    }
  }
  return state;
}
