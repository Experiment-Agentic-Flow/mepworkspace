import { CloseoutAction, CloseoutActionTypes } from './closeout.actions';
import { EquipmentPayloadModel } from './models/equipment';
import { GeneralExpensePayloadModel } from './models/generalExpense';
import { ContractPayloadModel } from './models/subContractors';
import { FinalPricingPayloadModel, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel, SubContractorsPricingModel } from './models/finalPricing';
import { LaborPayloadModel } from './models/labor';
import { BreakdownPayloadModel } from './models/breakdown';

export const CLOSEOUT_FEATURE_KEY = 'closeout';
export type UpdatablePropertyNamesEquipment = 'equipment' |  'quantity' | 'rentalLength' | 'rateType' | 'rentalRate'  | 'tax' | 'overhead' | 'markup';
export type UpdatablePropertyNamesGeneralExpense = 'generalExpense' |  'quantity' | 'cost' | 'tax' | 'overhead' | 'markup';
export type UpdatablePropertyNamesLabor = 'description' | 'hours' | 'cost' | 'burden' | 'fringe';
export type UpdatablePropertyNamesGlobalFactors = 'globalFactor';
export type UpdatablePropertyNamesBreakdown = 'factor';
export type UpdatablePropertyNamesDrawing= 'factor';
export interface CloseoutState {
  labor: LaborPayloadModel;
  equipment: EquipmentPayloadModel;
  generalExpense: GeneralExpensePayloadModel;
  sub: ContractPayloadModel;
  finalPricing: FinalPricingPayloadModel;
  materialPricing: MaterialPricingModel;
  laborPricing: LaborPricingModel;
  rentalEquipmentPricing: RentalEquipmentPricingModel;
  subContractorPricing: SubContractorsPricingModel; 
  breakdown: BreakdownPayloadModel;
  selectedLaborTotalId?: string | number;
  laborLoaded: boolean;
  equipmentLoaded: boolean;
  generalExpenseLoaded: boolean;
  subLoaded: boolean;
  finalPricingLoaded: boolean;
  breakdownLoaded: boolean;
  error?: any; // last error (if any)
}

export enum LaborSection {
  Direct,
  Breakdown,
  Indirect
}


export interface CloseoutPartialState {
  readonly [CLOSEOUT_FEATURE_KEY]: CloseoutState;
}

export const initialCloseoutState: CloseoutState = {
  labor: null,
  equipment: null,
  generalExpense: null,
  sub: null,
  finalPricing: null,
  materialPricing: null,
  laborPricing: null,
  rentalEquipmentPricing: null,
  subContractorPricing: null,
  breakdown: null,
  laborLoaded: false,
  equipmentLoaded: false,
  generalExpenseLoaded: false,
  subLoaded: false,
  finalPricingLoaded: false,
  breakdownLoaded: false
};

export class PricedItemCopy {
  id: string;
  fittingId: string;
  system: string;
  material: string;
  materialImage: string;
  itemDescription: string;
  itemType: string;
  manufacturer: string;
  size: string;
  quantity: number;
  quantityUnit: string;
  price: number;
  priceUnit: string;
  discountMultiplier: number;
  discountMultiplierManuallyChanged: boolean;
  netPrice: number;
  netPriceManuallyChanged: boolean;
  laborHours: number;
  laborHoursManuallyChanged: boolean;
  vendor: string;
  vendorManuallyChanged: boolean;
  laborFactor: number;
  subProductName = 'default';
  drawingName: string
}

export function closeoutReducer(state: CloseoutState = initialCloseoutState, action: CloseoutAction): CloseoutState {
  switch (action.type) {
    case CloseoutActionTypes.LaborStarted: {
      const tmpLabor = {...state.labor };
      
      switch(action.payload) {
        case LaborSection.Direct: {
          tmpLabor.directStarted = true;
          break;
        }
        case LaborSection.Breakdown: {
          tmpLabor.breakdownStarted = true;
          break;
        }
        case LaborSection.Indirect: {
          tmpLabor.indirectStarted = true;
          break;
        }
      };
      state = {
        ...state,
        labor: tmpLabor
      };
      break;
    }
    case CloseoutActionTypes.LaborStartedError: {
      const tmpLabor = null;
      state = {
        ...state,
        labor:tmpLabor
      };
      break;
    }
    case CloseoutActionTypes.LaborLoaded: {
      state = {
        ...state,
        labor: action.payload,
        laborLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.LaborLoadError: {
      state = {
        ...state,
        laborLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateLaborPayloadModelSaved: {
      state = {
        ...state,
        labor: action.payload,
        laborLoaded: true 
      };
      break;
    }
    case CloseoutActionTypes.CreateLaborPayloadModelSaveError: {
      state = {
        ...state,
        laborLoaded: false  
      };
      break;
    }
    case CloseoutActionTypes.EquipmentLoaded: {
      state = {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.EquipmentLoadError: {
      state = {
        ...state,
        equipmentLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateEquipmentPayloadModelSaved: {
      state = {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true  
      };
      break;
    }
    case CloseoutActionTypes.CreateEquipmentPayloadModelSaveError: {
      state = {
        ...state,
        laborLoaded: false 
      };
      break;
    }
    case CloseoutActionTypes.GeneralExpenseLoaded: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.GeneralExpenseLoadError: {
      state = {
        ...state,
        generalExpenseLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateGeneralExpensePayloadModelSaved: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true  
      };
      break;
    }
    case CloseoutActionTypes.CreateGeneralExpensePayloadModelSaveError: {
      state = {
        ...state,
        generalExpenseLoaded: false  
      };
      break;
    }
    case CloseoutActionTypes.SubLoaded: {
      state = {
        ...state,
        sub: action.payload,
        subLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.SubLoadError: {
      state = {
        ...state,
        subLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelSaved: {
      state = {
        ...state,
        sub: action.payload,
        subLoaded: true  
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelSaveError: {
      state = {
        ...state,
        subLoaded: false  
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelSaveError: {
      state = {
        ...state,
        subLoaded: false  
      };
      break;
    }
    case CloseoutActionTypes.FinalPricingLoaded: {
      state = {
        ...state,
        finalPricing: action.payload,
        finalPricingLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.FinalPricingLoadError: {
      state = {
        ...state,
        finalPricingLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateFinalPricingPayloadModelSaved: {
      state = {
        ...state,
        finalPricing: action.payload,
        finalPricingLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateFinalPricingPayloadModelSaveError: {
      state = {
        ...state,
        finalPricingLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.BreakdownLoaded: {
      state = {
        ...state,
        breakdown: action.payload,
        breakdownLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateBreakdownPayloadModelSaved: {
      state = {
        ...state,
        breakdown: action.payload,
        breakdownLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateBreakdownPayloadModelSaveError: {
      state = {
        ...state,
        breakdownLoaded: false
      };
      break;
    }
  }
  return state;
}
