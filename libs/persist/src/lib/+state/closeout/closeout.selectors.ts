import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CLOSEOUT_FEATURE_KEY, CloseoutState } from './closeout.reducer';

// Lookup the 'Closeout' feature state managed by NgRx
const getCloseoutState = createFeatureSelector<CloseoutState>(CLOSEOUT_FEATURE_KEY);
const getError = createSelector(getCloseoutState, (state: CloseoutState) => state.error);

//begin labor
const getLoadedLabor= createSelector(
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

// const getSelectedLaborTotalId = createSelector(
//   getCloseoutState,
//   (state: CloseoutState) => state.selectedLaborTotalId);

// const getSelectedLaborTotal = createSelector(
//   getLabor,
//   getSelectedLaborTotalId,
//   (labor, id) => {
//   const result = allLaborTotals.labor.find(it => it['id'] === id);
//   return result ? Object.assign({}, result) : undefined;
// });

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
const getLoadedSub= createSelector(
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
  return isLoaded ? state.sub.groups : [];
});
//end subcontracctors

// const getLoadedSubContractors = createSelector(
//   getCloseoutState,
//   (state: CloseoutState) => state.subContractorsLoaded);

// const getSubContractors = createSelector(
//   getCloseoutState,
//   getLoadedSubContractors,
//   (state: CloseoutState, isLoaded) => {
//   return isLoaded ? state.subContractors : [];
// });

const getLoadedFinalPricing = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.finalPricingLoaded);

const getFinalPricing = createSelector(
  getCloseoutState,
  getLoadedFinalPricing,
  (state: CloseoutState, isLoaded) => {
  return isLoaded ? state.finalPricing : [];
});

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
  getLoadedSub,
  getSub,
  getSubGroup,
  getLoadedFinalPricing,
  getFinalPricing,
  getError,
};
