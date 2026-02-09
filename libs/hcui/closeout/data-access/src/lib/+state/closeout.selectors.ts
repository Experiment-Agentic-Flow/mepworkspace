import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CLOSEOUT_FEATURE_KEY, CloseoutState } from './closeout.reducer';
import { cloneDeep } from 'lodash';
import { SortingService } from '@hcworkspace/shared/utilities/sorting';

// Lookup the 'Closeout' feature state managed by NgRx
const getCloseoutState = createFeatureSelector<CloseoutState>(CLOSEOUT_FEATURE_KEY);
const getError = createSelector(getCloseoutState, (state: CloseoutState) => state.error);

//begin labor
const getLoadedLabor = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.laborLoaded);

const getLabor = createSelector(
  getCloseoutState,
  getLoadedLabor,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.labor : null;
  });

const getCrewRateList = createSelector(
  getCloseoutState,
  getLoadedLabor,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.labor.crewItemList : [];
  });
//end labor

//begin equipment
const getLoadedEquipment = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.equipmentLoaded);

const getEquipment = createSelector(
  getCloseoutState,
  getLoadedEquipment,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.equipment : null;
  });

const getEquipmentList = createSelector(
  getCloseoutState,
  getLoadedEquipment,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.equipment.equipmentList : [];
  });
//end equipment

//begin general expense
const getLoadedGeneralExpense = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.generalExpenseLoaded);

const getGeneralExpense = createSelector(
  getCloseoutState,
  getLoadedGeneralExpense,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.generalExpense : null;
  });

const getGeneralExpenseList = createSelector(
  getCloseoutState,
  getLoadedGeneralExpense,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.generalExpense.generalExpenseList : [];
  });
//end general expense

//begin subcontracctors
const getSavingSub = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.subSaving);

const getLoadedSub = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.subLoaded);

const getSub = createSelector(
  getCloseoutState,
  getLoadedSub,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.sub : null;
  });

const getSubGroup = createSelector(
  getCloseoutState,
  getLoadedSub,
  (state: CloseoutState, isLoaded) => {
    if (state.sub) {
      if (state.sub.groups) {
        return isLoaded ? state.sub.groups : [];
      }
    }
  });
//end subcontracctors

//begin finalpricing
const getLoadedFinalPricing = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.finalPricingLoaded);

const getFinalPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing : null;
  });

const getMaterialPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing.materialPricing : null;
  });

const getLaborPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing.laborPricing : null;
  });

const getRentalEquipmentPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing.rentalEquipmentPricing : null;
  });

const getGeneralExpensePricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing.generalExpensePricing : null;
  });

const getSubcontractorPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing.subContractorsPricing : null;
  });

const getQuotesPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.finalPricing.quotesPricing : null;
  });
//end finalpricing

//begin breakdown
const getLoadedBreakdown = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.breakdownLoaded);

const getBreakdown = createSelector(getCloseoutState, getLoadedBreakdown, (state: CloseoutState, isLoaded) => {
  if (isLoaded) {
    const clonedBreakdown = cloneDeep(state.breakdown);

    clonedBreakdown.wbsBreakdowns = SortingService.sortDataByProperty(clonedBreakdown.wbsBreakdowns, 'name');
    return clonedBreakdown;
  }

  return null;
});

const getGlobalFactor = createSelector(
  getCloseoutState,
  getLoadedBreakdown,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.breakdown.globalFactors : null;
  });

const getSystemBreakdownList = createSelector(
  getCloseoutState,
  getLoadedBreakdown,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.breakdown.systemBreakdowns : [];
  });

const getDrawingBreakdownList = createSelector(
  getCloseoutState,
  getLoadedBreakdown,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.breakdown.drawingBreakdowns : [];
  });
//end breakdown

//begin line item data
const getLineItemBreakdowns = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.lineItemBreakdowns
);

const getLineItemTotalLaborAndPrice = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.lineItemTotalLaborAndPrice
);
//end line item data

const getStatus = createSelector(getCloseoutState, (state) => state.isBusy);

//begin bid breakdowns
const getLoadedBidBreakdowns = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.bidBreakdownsLoaded
);

const getBidBreakdowns = createSelector(
  getCloseoutState,
  getLoadedBidBreakdowns,
  (state: CloseoutState, isLoaded) => {
    return isLoaded ? state.bidBreakdowns : [];
  }
);
//end bid breakdowns

export const closeoutQuery = {
  getLoadedLabor,
  getCrewRateList,
  getLabor,
  getLoadedEquipment,
  getEquipment,
  getEquipmentList,
  getLoadedGeneralExpense,
  getGeneralExpense,
  getGeneralExpenseList,
  getSavingSub,
  getLoadedSub,
  getSub,
  getSubGroup,
  getLoadedFinalPricing,
  getFinalPricing,
  getMaterialPricing,
  getLaborPricing,
  getRentalEquipmentPricing,
  getGeneralExpensePricing,
  getSubcontractorPricing,
  getQuotesPricing,
  getLoadedBreakdown,
  getBreakdown,
  getGlobalFactor,
  getSystemBreakdownList,
  getDrawingBreakdownList,
  getError,
  getCloseoutState,
  getStatus,
  getLineItemBreakdowns,
  getLineItemTotalLaborAndPrice,
  getLoadedBidBreakdowns,
  getBidBreakdowns
};
