import { CloseoutAction, CloseoutActionTypes } from './closeout.actions';
import {
  LaborPayloadModel, EquipmentPayloadModel, GeneralExpensePayloadModel, ContractPayloadModel,
  FinalPricingPayloadModel, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel,
  SubContractorsPricingModel, BreakdownPayloadModel, LaborHoursBreakdown
} from '../models';

export const CLOSEOUT_FEATURE_KEY = 'closeout';
export type UpdatablePropertyNamesLabor = 'description' | 'hours' | 'cost' | 'burden' | 'fringe';
export type UpdatablePropertyNamesGlobalFactors = 'globalFactor';
export type UpdatablePropertyNamesBreakdown = 'factor';
export type UpdatablePropertyNamesDrawing = 'factor';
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
  subSaving: boolean;
  subLoaded: boolean;
  finalPricingLoaded: boolean;
  breakdownLoaded: boolean;
  rentalEquipmentAdjusted: boolean;
  generalExpenseAdjusted: boolean;
  subcontractorAdjusted: boolean;
  finalMaterialUpdated: boolean;
  finalLaborUpdated: boolean;
  finalTotalsUpdated: boolean;
  error?: any; // last error (if any)
  isBusy: boolean; // used for mep spinner
  lineItemDrawingBreakdowns: LaborHoursBreakdown[];
  lineItemSystemBreakdowns: LaborHoursBreakdown[];
  lineItemTotalLabor: number;
  lineItemTotalPrice: number;
  lineItemWbsBreakdowns: LaborHoursBreakdown[];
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
  subSaving: false,
  subLoaded: false,
  finalPricingLoaded: false,
  breakdownLoaded: false,
  rentalEquipmentAdjusted: false,
  generalExpenseAdjusted: false,
  subcontractorAdjusted: false,
  finalMaterialUpdated: false,
  finalLaborUpdated: false,
  finalTotalsUpdated: false,
  isBusy: false,
  lineItemDrawingBreakdowns: [],
  lineItemSystemBreakdowns: [],
  lineItemTotalLabor: 0,
  lineItemTotalPrice: 0,
  lineItemWbsBreakdowns: []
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
  laborFactor: number;
  subProductName = 'default';
  drawingName: string
}

export function closeoutReducer(state: CloseoutState = initialCloseoutState, action: CloseoutAction): CloseoutState {
  switch (action.type) {
    case CloseoutActionTypes.LaborStarted: {
      const tmpLabor = { ...state.labor };

      switch (action.payload) {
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
        labor: tmpLabor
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
    case CloseoutActionTypes.TotalLaborLoaded: {
      state = {
        ...state,
        labor: action.payload.labor,
        breakdown: action.payload.breakdown,
        laborLoaded: true,
        breakdownLoaded: true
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
        equipmentLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.UnloadEquipment: {
      state = {
        ...state,
        equipmentLoaded: false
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
    case CloseoutActionTypes.UnloadGeneralExpense: {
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
    case CloseoutActionTypes.UnloadSubcontractors: {
      state = {
        ...state,
        subLoaded: false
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
    case CloseoutActionTypes.CreateSubPayloadModel: {
      state = {
        ...state,
        sub: action.payload,
        subSaving: true,
        subLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelSaved: {
      state = {
        ...state,
        sub: action.payload,
        subSaving: false,
        subLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelSaveError: {
      state = {
        ...state,
        subSaving: false,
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
    case CloseoutActionTypes.UpdateRentalEquipmentPricingModel: {
      state = {
        ...state,
        rentalEquipmentAdjusted: false,
        isBusy: true
      }
      break;
    }

    case CloseoutActionTypes.RentalEquipmentUpdated: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal
      }
      state.finalPricing.rentalEquipmentPricing = {
        ...state.finalPricing.rentalEquipmentPricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total
      }
      state = {
        ...state,
        rentalEquipmentAdjusted: true,
        isBusy: false
      }

      break;
    }
    case CloseoutActionTypes.UpdateMaterialPricingModel: {
      state = {
        ...state,
        isBusy: true
      }
      break;
    }

    case CloseoutActionTypes.MaterialPricingUpdated: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal,
      }
      state.finalPricing.materialPricing = {
        ...state.finalPricing.materialPricing,
        tax: action.payload.tax,
        overhead: action.payload.overhead,
        markup: action.payload.markup,
        total: action.payload.total
      }
      state = {
        ...state,
        finalMaterialUpdated: true,
        isBusy: false
      }
      break;
    }
    case CloseoutActionTypes.UpdateLaborPricingModel: {
      state = {
            ...state,
            isBusy: true
          }
          break;
    }
    case CloseoutActionTypes.LaborPricingUpdated: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal,
      }
      state.finalPricing.laborPricing = {
        ...state.finalPricing.laborPricing,
        tax: action.payload.tax,
        overhead: action.payload.overhead,
        markup: action.payload.markup,
        total: action.payload.total
      }
      state = {
        ...state,
        finalLaborUpdated: true,
        isBusy: false
      }
      break;
    }

    case CloseoutActionTypes.ResetFinalPricing: {
      state = {
        ...state,
        finalPricing: null,
        finalTotalsUpdated: false
      }
      break;
    }
    case CloseoutActionTypes.UpdateTotals: {
      state = {
        ...state,
        isBusy: true
      }
      break;
    }
    case CloseoutActionTypes.FinalPricingTotalsUpdated: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal,
        footerTax: action.payload.tax,
        footerMarkup: action.payload.markup,
        footerOverhead: action.payload.overhead
      }
      state = {
        ...state,
        finalTotalsUpdated: true,
        isBusy :false
      }
      break;
    }

    case CloseoutActionTypes.GeneralExpenseUpdated: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal
      }

      state.finalPricing.generalExpensePricing = {
        ...state.finalPricing.generalExpensePricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total
      }
      state = {
        ...state,
        generalExpenseAdjusted: true,
        isBusy :false
      }

      break;
    }
    case  CloseoutActionTypes.UpdateGeneralExpensePricingModel:{
      state = {
        ...state,
        isBusy: true
      }
      break;
    }

    case CloseoutActionTypes.UpdateSubContractorsPricingModel:{
      state = {
        ...state,
        isBusy: true
      }
      break;
    }

    case CloseoutActionTypes.SubContractorUpdated: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal
      }

      state.finalPricing.subContractorsPricing = {
        ...state.finalPricing.subContractorsPricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total
      }
      state = {
        ...state,
        subcontractorAdjusted: true,
        isBusy: false
      }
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
        finalPricingLoaded: false,
        isBusy: false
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
    case CloseoutActionTypes.LoadTotalLaborFromLineItemSuccess: {
      state = {
        ...state,
        lineItemTotalLabor: action.totalLabor
      };
      break;
    }
    case CloseoutActionTypes.LoadTotalPriceFromLineItemSuccess: {
      state = {
        ...state,
        lineItemTotalPrice: action.totalPrice
      };
      break;
    }
    case CloseoutActionTypes.LoadLaborDetailFromLineItemSuccess: {
      state = {
        ...state,
        lineItemDrawingBreakdowns: action.breakdowns.drawingBreakdowns,
        lineItemWbsBreakdowns: action.breakdowns.wbsBreakdowns
      };
      break;
    }
    case CloseoutActionTypes.BreakdownLoadedUsingLineItemData: {
      state = {
        ...state,
        breakdown: action.payload,
        breakdownLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.FinalPricingLoadUsingLineItemDataError: {
      state = {
        ...state,
        finalPricingLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateBreakdownPayloadModelUsingLineItemDataSaved: {
      state = {
        ...state,
        breakdown: action.payload,
        breakdownLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateBreakdownPayloadModelUsingLineItemDataSaveError: {
      state = {
        ...state,
        breakdownLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateEquipmentPayloadModelUsingLineItemDataSaved: {
      state = {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateEquipmentPayloadModelUsingLineItemDataSaveError: {
      state = {
        ...state,
        equipmentLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateGeneralExpensePayloadModelUsingLineItemDataSaved: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateGeneralExpensePayloadModelUsingLineItemDataSaveError: {
      state = {
        ...state,
        generalExpenseLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelUsingLineItemDataSaved: {
      state = {
        ...state,
        sub: action.payload,
        subSaving: false,
        subLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateSubPayloadModelUsingLineItemDataSaveError: {
      state = {
        ...state,
        subSaving: false,
        subLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.CreateLaborPayloadModelUsingLineItemDataSaved: {
      state = {
        ...state,
        labor: action.payload,
        laborLoaded: true
      };
      break;
    }
    case CloseoutActionTypes.CreateLaborPayloadModelUsingLineItemDataSaveError: {
      state = {
        ...state,
        laborLoaded: false
      };
      break;
    }
    case CloseoutActionTypes.UpdateMaterialPricingModelUsingLineItemData: {
      state = {
        ...state,
        isBusy: true
      }
      break;
    }
    case CloseoutActionTypes.MaterialPricingUpdatedUsingLineItemData: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal,
      }
      state.finalPricing.materialPricing = {
        ...state.finalPricing.materialPricing,
        tax: action.payload.tax,
        overhead: action.payload.overhead,
        markup: action.payload.markup,
        total: action.payload.total
      }
      state = {
        ...state,
        finalMaterialUpdated: true,
        isBusy: false
      }
      break;
    }
    case CloseoutActionTypes.CreateFinalPricingPayloadModelUsingLineItemDataSaveError: {
      state = {
        ...state,
        finalPricingLoaded: false,
        isBusy: false
      };
      break;
    }
    case CloseoutActionTypes.UpdateLaborPricingModelUsingLineItemData: {
      state = {
            ...state,
            isBusy: true
          }
          break;
    }
    case CloseoutActionTypes.LaborPricingUpdatedUsingLineItemData: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal,
      }
      state.finalPricing.laborPricing = {
        ...state.finalPricing.laborPricing,
        tax: action.payload.tax,
        overhead: action.payload.overhead,
        markup: action.payload.markup,
        total: action.payload.total
      }
      state = {
        ...state,
        finalLaborUpdated: true,
        isBusy: false
      }
      break;
    }
    case CloseoutActionTypes.UpdateRentalEquipmentPricingModelUsingLineItemData: {
      state = {
        ...state,
        rentalEquipmentAdjusted: false,
        isBusy: true
      }
      break;
    }
    case CloseoutActionTypes.RentalEquipmentUpdatedUsingLineItemData: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal
      }
      state.finalPricing.rentalEquipmentPricing = {
        ...state.finalPricing.rentalEquipmentPricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total
      }
      state = {
        ...state,
        rentalEquipmentAdjusted: true,
        isBusy: false
      }

      break;
    }
    case  CloseoutActionTypes.UpdateGeneralExpensePricingModelUsingLineItemData:{
      state = {
        ...state,
        isBusy: true
      }
      break;
    }
    case CloseoutActionTypes.GeneralExpenseUpdatedUsingLineItemData: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal
      }

      state.finalPricing.generalExpensePricing = {
        ...state.finalPricing.generalExpensePricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total
      }
      state = {
        ...state,
        generalExpenseAdjusted: true,
        isBusy :false
      }

      break;
    }
    case CloseoutActionTypes.UpdateSubContractorsPricingModelUsingLineItemData:{
      state = {
        ...state,
        isBusy: true
      }
      break;
    }

    case CloseoutActionTypes.SubContractorUpdatedUsingLineItemData: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal
      }

      state.finalPricing.subContractorsPricing = {
        ...state.finalPricing.subContractorsPricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total
      }
      state = {
        ...state,
        subcontractorAdjusted: true,
        isBusy: false
      }
      break;
    }
    case CloseoutActionTypes.UpdateTotalsUsingLineItemData: {
      state = {
        ...state,
        isBusy: true
      }
      break;
    }
    case CloseoutActionTypes.FinalPricingTotalsUpdatedUsingLineItemData: {
      state.finalPricing = {
        ...state.finalPricing,
        footerProjectTotal: action.payload.projectTotal,
        footerTax: action.payload.tax,
        footerMarkup: action.payload.markup,
        footerOverhead: action.payload.overhead
      }
      state = {
        ...state,
        finalTotalsUpdated: true,
        isBusy :false
      }
      break;
    }
  }
  return state;
}
