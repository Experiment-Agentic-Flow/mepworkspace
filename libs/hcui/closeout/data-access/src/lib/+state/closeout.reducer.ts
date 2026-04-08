import { createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import {
  BreakdownPayloadModel,
  ContractPayloadModel,
  EquipmentPayloadModel,
  FinalPricingPayloadModel,
  GeneralExpensePayloadModel,
  LaborHoursBreakdown,
  LaborPayloadModel,
  LaborPricingModel,
  MaterialPricingModel,
  QuotesPricingModel,
  RentalEquipmentPricingModel,
  SubContractorsPricingModel,
} from '../models';
import * as CloseoutActions from './closeout.actions';
import { CostAllocation } from '@hcworkspace/hcui/closeout/model';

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
  quotesPricing: QuotesPricingModel;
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
  quotesAdjusted: boolean;
  finalMaterialUpdated: boolean;
  finalLaborUpdated: boolean;
  finalTotalsUpdated: boolean;
  error?: any; // last error (if any)
  isBusy: boolean; // used for mep spinner
  lineItemSystemBreakdowns: LaborHoursBreakdown[];
  lineItemTotalLaborAndPrice: {
    totalPrice: number;
    totalLabor: number;
  };
  lineItemBreakdowns: {
    drawingBreakdowns: LaborHoursBreakdown[];
    wbsBreakdowns: LaborHoursBreakdown[];
  };
  costAllocations: CostAllocation[];
  quotationReport: { closeoutFinalPricingTotal: number | null };
}

export enum LaborSection {
  Direct,
  Breakdown,
  Indirect,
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
  quotesPricing: null,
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
  quotesAdjusted: false,
  finalMaterialUpdated: false,
  finalLaborUpdated: false,
  finalTotalsUpdated: false,
  isBusy: false,
  lineItemSystemBreakdowns: [],
  lineItemBreakdowns: {
    drawingBreakdowns: [],
    wbsBreakdowns: [],
  },
  lineItemTotalLaborAndPrice: {
    totalPrice: 0,
    totalLabor: 0,
  },
  costAllocations: [],
  quotationReport: { closeoutFinalPricingTotal: null },
};

const reducer = createReducer(
  initialCloseoutState,
  on(CloseoutActions.loadBreakdownUsingLineItemSuccess, (state, action) => ({
    ...state,
    breakdown: action.data,
    breakdownLoaded: true,
  })),

  on(CloseoutActions.loadFinalPricingUsingLineItem, (state) => ({
    ...state,
    finalPricingLoaded: false,
  })),

  on(CloseoutActions.loadFinalPricingUsingLineItemFailure, (state) => ({
    ...state,
    finalPricingLoaded: false,
  })),

  on(CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess, (state, action) => ({
    ...state,
    breakdown: action.data,
    breakdownLoaded: true,
  })),

  on(CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure, (state) => ({
    ...state,
    breakdownLoaded: false,
  })),

  on(CloseoutActions.createEquipmentPayloadModelUsingLineItemSuccess, (state, action) => ({
    ...state,
    equipment: action.data,
    equipmentLoaded: true,
  })),

  on(CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure, (state) => ({
    ...state,
    equipmentLoaded: false,
  })),

  on(CloseoutActions.createGeneralExpensePayloadModelUsingLineItemSuccess, (state, action) => ({
    ...state,
    generalExpense: action.data,
    generalExpenseLoaded: true,
  })),

  on(CloseoutActions.createGeneralExpensePayloadModelUsingLineItemFailure, (state) => ({
    ...state,
    generalExpenseLoaded: false,
  })),

  on(CloseoutActions.createSubPayloadModelUsingLineItemSuccess, (state, action) => ({
    ...state,
    sub: action.data,
    subSaving: false,
    subLoaded: true,
  })),

  on(CloseoutActions.createSubPayloadModelUsingLineItemFailure, (state) => ({
    ...state,
    subSaving: false,
    subLoaded: false,
  })),

  on(CloseoutActions.createLaborPayloadModelUsingLineItemSuccess, (state, action) => ({
    ...state,
    labor: action.data,
    laborLoaded: true,
  })),

  on(CloseoutActions.createLaborPayloadModelUsingLineItemFailure, (state) => ({
    ...state,
    laborLoaded: false,
  })),

  on(CloseoutActions.updateMaterialPricingModelUsingLineItem, (state) => ({
    ...state,
    isBusy: true,
  })),

  on(CloseoutActions.updateMaterialPricingModelUsingLineItemSuccess, (state, action) => {
    const finalPricing = {
      ...state.finalPricing,
      footerProjectTotal: action.data.projectTotal,
    };

    finalPricing.materialPricing = {
      ...state.finalPricing.materialPricing,
      tax: action.data.tax,
      overhead: action.data.overhead,
      markup: action.data.markup,
      total: action.data.total,
    };

    return {
      ...state,
      finalPricing: finalPricing,
      finalMaterialUpdated: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure, (state) => ({
    ...state,
    finalPricingLoaded: false,
    isBusy: false,
  })),

  on(CloseoutActions.updateLaborPricingModelUsingLineItem, (state) => ({
    ...state,
    isBusy: true,
  })),

  on(CloseoutActions.updateLaborPricingModelUsingLineItemSuccess, (state, action) => {
    const finalPricing = cloneDeep(state.finalPricing);

    finalPricing.footerProjectTotal = action.data.projectTotal;
    finalPricing.laborPricing = {
      ...state.finalPricing.laborPricing,
      tax: action.data.tax,
      overhead: action.data.overhead,
      markup: action.data.markup,
      total: action.data.total,
    };

    return {
      ...state,
      finalPricing: finalPricing,
      finalLaborUpdated: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem, (state) => ({
    ...state,
    rentalEquipmentAdjusted: false,
    isBusy: true,
  })),

  on(CloseoutActions.updateRentalEquipmentPricingModelUsingLineItemSuccess, (state, action) => {
    const finalPricing = cloneDeep(state.finalPricing);

    finalPricing.footerProjectTotal = action.data.projectTotal;

    finalPricing.rentalEquipmentPricing = {
      ...state.finalPricing.rentalEquipmentPricing,
      adjustment: action.data.adjustment,
      subtotal: action.data.subtotal,
      total: action.data.total,
    };
    return {
      ...state,
      finalPricing: finalPricing,
      rentalEquipmentAdjusted: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.updateGeneralExpensePricingModelUsingLineItem, (state) => ({
    ...state,
    isBusy: true,
  })),

  on(CloseoutActions.updateGeneralExpensePricingModelUsingLineItemSuccess, (state, action) => {
    const finalPricing = cloneDeep(state.finalPricing);

    finalPricing.footerProjectTotal = action.data.projectTotal;

    finalPricing.generalExpensePricing = {
      ...state.finalPricing.generalExpensePricing,
      adjustment: action.data.adjustment,
      subtotal: action.data.subtotal,
      total: action.data.total,
    };
    return {
      ...state,
      finalPricing: finalPricing,
      generalExpenseAdjusted: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.updateSubContractorsPricingModelUsingLineItem, (state) => ({
    ...state,
    isBusy: true,
  })),

  on(CloseoutActions.updateSubContractorsPricingModelUsingLineItemSuccess, (state, action) => {
    const finalPricing = cloneDeep(state.finalPricing);

    finalPricing.footerProjectTotal = action.data.projectTotal;

    finalPricing.subContractorsPricing = {
      ...state.finalPricing.subContractorsPricing,
      adjustment: action.data.adjustment,
      subtotal: action.data.subtotal,
      total: action.data.total,
    };
    return {
      ...state,
      finalPricing: finalPricing,
      subcontractorAdjusted: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.updateQuotesPricingModelUsingLineItem, (state) => ({
    ...state,
    quotesAdjusted: false,
    isBusy: true,
  })),

  on(CloseoutActions.updateQuotesPricingModelUsingLineItemSuccess, (state, action) => {
    const finalPricing = cloneDeep(state.finalPricing);

    finalPricing.footerProjectTotal = action.data.projectTotal;

    finalPricing.quotesPricing = {
      ...state.finalPricing.quotesPricing,
      adjustment: action.data.adjustment,
      subtotal: action.data.subtotal,
      total: action.data.total,
    };
    return {
      ...state,
      finalPricing: finalPricing,
      quotesAdjusted: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.updateTotalsUsingLineItem, (state) => ({
    ...state,
    isBusy: true,
  })),

  on(CloseoutActions.updateTotalsUsingLineItemSuccess, (state, action) => {
    const finalPricing = cloneDeep(state.finalPricing);

    finalPricing.footerProjectTotal = action.data.projectTotal;
    finalPricing.footerTax = action.data.tax;
    finalPricing.footerMarkup = action.data.markup;
    finalPricing.footerOverhead = action.data.overhead;

    return {
      ...state,
      finalPricing: finalPricing,
      finalTotalsUpdated: true,
      isBusy: false,
    };
  }),

  on(CloseoutActions.startLaborUsingLineItemSuccess, (state, action) => {
    const tmpLabor = { ...state.labor };

    switch (action.data) {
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
    }
    return {
      ...state,
      labor: tmpLabor,
    };
  }),

  on(CloseoutActions.startLaborUsingLineItemFailure, (state) => {
    return {
      ...state,
      labor: null,
    };
  }),

  on(CloseoutActions.updateSubPayloadState, (state, action) => {
    const subContractorGroupModelIndex = action.contractPayload.groups.findIndex(
      (x) => x.id === action.subContractorGroup.id
    );

    const newContractPayloadModel = { ...action.contractPayload };
    const newGroups = [...newContractPayloadModel.groups];
    newGroups[subContractorGroupModelIndex] = action.subContractorGroup;
    newContractPayloadModel.groups = newGroups;
    newContractPayloadModel.estimateId = action.estimateId;

    return {
      ...state,
      sub: newContractPayloadModel,
    };
  }),

  on(CloseoutActions.loadTotalLaborAndTotalPriceFromLineItemSuccess, (state, action) => {
    return {
      ...state,
      lineItemTotalLaborAndPrice: {
        totalLabor: action.totalLabor,
        totalPrice: action.totalPrice,
      },
    };
  }),
  on(CloseoutActions.costAllocationLoaded, (state, action) => {
    return {
      ...state,
      costAllocations: action.payload,
    };
  }),
  on(CloseoutActions.updateCostAllocationSuccess, (state, action) => {
    const updatedAllocations = action.payload;

    // Create a map of updated allocations by id for efficient lookup
    const updatedMap = new Map(updatedAllocations.map((allocation) => [allocation.id, allocation]));

    // Update existing allocations or keep them unchanged
    const costAllocations = state.costAllocations.map((allocation) => updatedMap.get(allocation.id) ?? allocation);

    // Add any new allocations that don't exist in the current state
    const existingIds = new Set(state.costAllocations.map((a) => a.id));
    const newAllocations = updatedAllocations.filter((a) => !existingIds.has(a.id));

    return {
      ...state,
      costAllocations: [...costAllocations, ...newAllocations],
    };
  }),
  on(CloseoutActions.deleteWbsCostAllocationSuccess, (state, action) => {
    const updatedCostAllocations = state.costAllocations.map((costAllocation) => {
      // If costAllocationIds was provided and this CA is not targeted, leave it unchanged
      if (action.costAllocationIdsAffected.length && !action.costAllocationIdsAffected.includes(costAllocation.id)) {
        return costAllocation;
      }

      const filteredWbs = costAllocation.wbsCostAllocations.filter(
        (w) => !action.wbsCostAllocationTagIdsDeleted.includes(w.tagId)
      );

      // If nothing changed, return original object to avoid unnecessary updates
      if (filteredWbs.length === costAllocation.wbsCostAllocations.length) {
        return costAllocation;
      }

      return {
        ...costAllocation,
        wbsCostAllocations: filteredWbs,
      } as CostAllocation;
    });

    return {
      ...state,
      costAllocations: updatedCostAllocations,
    };
  }),
  on(CloseoutActions.costAllocationLoadError, (state) => {
    return {
      ...state,
      costAllocations: [],
    };
  })
);

export function closeoutReducer(state: CloseoutState = initialCloseoutState, action: any): CloseoutState {
  switch (action.type) {
    case CloseoutActions.CloseoutActionTypes.LaborStarted: {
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
      }
      state = {
        ...state,
        labor: tmpLabor,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.LaborStartedError: {
      const tmpLabor = null;
      state = {
        ...state,
        labor: tmpLabor,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.LaborLoaded: {
      state = {
        ...state,
        labor: action.payload,
        laborLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.TotalLaborLoaded: {
      state = {
        ...state,
        labor: action.payload.labor,
        breakdown: action.payload.breakdown,
        laborLoaded: true,
        breakdownLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.LaborLoadError: {
      state = {
        ...state,
        laborLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateLaborPayloadModelSaved: {
      state = {
        ...state,
        labor: action.payload,
        laborLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateLaborPayloadModelSaveError: {
      state = {
        ...state,
        laborLoaded: false,
      };
      break;
    }
    case CloseoutActions.LoadEquipment:
    case CloseoutActions.CloseoutActionTypes.CreateEquipmentPayloadModel: {
      return {
        ...state,
        equipment: null,
        equipmentLoaded: false,
      };
    }
    case CloseoutActions.CloseoutActionTypes.EquipmentLoaded: {
      return {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true,
      };
    }
    case CloseoutActions.CloseoutActionTypes.EquipmentLoadError: {
      state = {
        ...state,
        equipmentLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateEquipmentPayloadModelSaved: {
      return {
        ...state,
        equipment: action.payload,
        equipmentLoaded: true,
      };
    }
    case CloseoutActions.CloseoutActionTypes.CreateEquipmentPayloadModelSaveError: {
      state = {
        ...state,
        equipmentLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.UnloadEquipment: {
      state = {
        ...state,
        equipment: null,
        equipmentLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.GeneralExpenseLoaded: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.GeneralExpenseLoadError: {
      state = {
        ...state,
        generalExpenseLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateGeneralExpensePayloadModelSaved: {
      state = {
        ...state,
        generalExpense: action.payload,
        generalExpenseLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateGeneralExpensePayloadModelSaveError: {
      state = {
        ...state,
        generalExpenseLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.UnloadGeneralExpense: {
      state = {
        ...state,
        generalExpenseLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.SubLoaded: {
      state = {
        ...state,
        sub: action.payload,
        subLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.UnloadSubcontractors: {
      state = {
        ...state,
        subLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.SubLoadError: {
      state = {
        ...state,
        subLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateSubPayloadModel: {
      state = {
        ...state,
        sub: action.payload,
        subSaving: true,
        subLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateSubPayloadModelSaved: {
      state = {
        ...state,
        sub: action.payload,
        subSaving: false,
        subLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateSubPayloadModelSaveError: {
      state = {
        ...state,
        subSaving: false,
        subLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.FinalPricingLoaded: {
      state = {
        ...state,
        finalPricing: action.payload,
        finalPricingLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.UpdateRentalEquipmentPricingModel: {
      state = {
        ...state,
        rentalEquipmentAdjusted: false,
        isBusy: true,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.RentalEquipmentUpdated: {
      const finalPricing = cloneDeep(state.finalPricing);

      finalPricing.footerProjectTotal = action.payload.projectTotal;
      finalPricing.rentalEquipmentPricing = {
        ...state.finalPricing.rentalEquipmentPricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total,
      };
      state = {
        ...state,
        finalPricing: finalPricing,
        rentalEquipmentAdjusted: true,
        isBusy: false,
      };

      break;
    }
    case CloseoutActions.CloseoutActionTypes.UpdateMaterialPricingModel: {
      state = {
        ...state,
        isBusy: true,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.MaterialPricingUpdated: {
      const finalPricing = cloneDeep(state.finalPricing);

      finalPricing.footerProjectTotal = action.payload.projectTotal;
      finalPricing.materialPricing = {
        ...state.finalPricing.materialPricing,
        tax: action.payload.tax,
        overhead: action.payload.overhead,
        markup: action.payload.markup,
        total: action.payload.total,
      };

      state = {
        ...state,
        finalPricing: finalPricing,
        finalMaterialUpdated: true,
        isBusy: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.UpdateLaborPricingModel: {
      state = {
        ...state,
        isBusy: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.LaborPricingUpdated: {
      const finalPricing = cloneDeep(state.finalPricing);

      finalPricing.footerProjectTotal = action.payload.projectTotal;
      finalPricing.laborPricing = {
        ...state.finalPricing.laborPricing,
        tax: action.payload.tax,
        overhead: action.payload.overhead,
        markup: action.payload.markup,
        total: action.payload.total,
      };

      state = {
        ...state,
        finalPricing: finalPricing,
        finalLaborUpdated: true,
        isBusy: false,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.ResetFinalPricing: {
      state = {
        ...state,
        finalPricing: null,
        finalTotalsUpdated: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CaptureQuotationSnapshot: {
      state = {
        ...state,
        quotationReport: { closeoutFinalPricingTotal: state.finalPricing?.footerProjectTotal ?? null },
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.DiscardQuotationSnapshot: {
      state = {
        ...state,
        quotationReport: { closeoutFinalPricingTotal: null },
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.UpdateTotals: {
      state = {
        ...state,
        isBusy: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.FinalPricingTotalsUpdated: {
      const finalPricing = cloneDeep(state.finalPricing);

      finalPricing.footerProjectTotal = action.payload.projectTotal;
      finalPricing.footerTax = action.payload.tax;
      finalPricing.footerMarkup = action.payload.markup;
      finalPricing.footerOverhead = action.payload.overhead;

      state = {
        ...state,
        finalPricing: finalPricing,
        finalTotalsUpdated: true,
        isBusy: false,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.GeneralExpenseUpdated: {
      const finalPricing = cloneDeep(state.finalPricing);

      finalPricing.footerProjectTotal = action.payload.projectTotal;
      finalPricing.generalExpensePricing = {
        ...state.finalPricing.generalExpensePricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total,
      };
      state = {
        ...state,
        finalPricing: finalPricing,
        generalExpenseAdjusted: true,
        isBusy: false,
      };

      break;
    }
    case CloseoutActions.CloseoutActionTypes.UpdateGeneralExpensePricingModel: {
      state = {
        ...state,
        isBusy: true,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.UpdateSubContractorsPricingModel: {
      state = {
        ...state,
        isBusy: true,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.SubContractorUpdated: {
      const finalPricing = cloneDeep(state.finalPricing);

      finalPricing.footerProjectTotal = action.payload.projectTotal;
      finalPricing.subContractorsPricing = {
        ...state.finalPricing.subContractorsPricing,
        adjustment: action.payload.adjustment,
        subtotal: action.payload.subtotal,
        total: action.payload.total,
      };
      state = {
        ...state,
        finalPricing: finalPricing,
        subcontractorAdjusted: true,
        isBusy: false,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.FinalPricingLoadError: {
      state = {
        ...state,
        finalPricingLoaded: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateFinalPricingPayloadModelSaved: {
      state = {
        ...state,
        finalPricing: action.payload,
        finalPricingLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateFinalPricingPayloadModelSaveError: {
      state = {
        ...state,
        finalPricingLoaded: false,
        isBusy: false,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.BreakdownLoaded: {
      state = {
        ...state,
        breakdown: action.payload,
        breakdownLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateBreakdownPayloadModelSaved: {
      state = {
        ...state,
        breakdown: action.payload,
        breakdownLoaded: true,
      };
      break;
    }
    case CloseoutActions.CloseoutActionTypes.CreateBreakdownPayloadModelSaveError: {
      state = {
        ...state,
        breakdownLoaded: false,
      };
      break;
    }

    case CloseoutActions.CloseoutActionTypes.LoadLaborDetailFromLineItemSuccess: {
      state = {
        ...state,
        lineItemBreakdowns: {
          drawingBreakdowns: action.breakdowns.drawingBreakdowns,
          wbsBreakdowns: action.breakdowns.wbsBreakdowns,
        },
      };
      break;
    }
    default:
      return reducer(state, action);
  }
  return state;
}
