import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CLOSEOUT_FEATURE_KEY, CloseoutState } from './closeout.reducer';

// Lookup the 'Closeout' feature state managed by NgRx
const getCloseoutState = createFeatureSelector<CloseoutState>(CLOSEOUT_FEATURE_KEY);
const getError = createSelector(getCloseoutState, (state: CloseoutState) => state.error);

const getLoadedLaborTotals = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.laborTotalsLoaded);

const getAllLaborTotals = createSelector(
  getCloseoutState,
  getLoadedLaborTotals,
  (state: CloseoutState, isLoaded) => {
  return isLoaded ? state.laborTotals : null;
});

const getSelectedLaborTotalId = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.selectedLaborTotalId);

const getSelectedLaborTotal = createSelector(
  getAllLaborTotals,
  getSelectedLaborTotalId,
  (allLaborTotals, id) => {
  const result = allLaborTotals.laborTotals.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getLoadedEquipment = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.equipmentLoaded);

const getEquipment = createSelector(
  getCloseoutState,
  getLoadedEquipment,
  (state: CloseoutState, isLoaded) => {
  return isLoaded ? state.equipment : [];
});

const getLoadedGeneralExpenses = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.generalExpensesLoaded);

const getGeneralExpenses = createSelector(
  getCloseoutState,
  getLoadedGeneralExpenses,
  (state: CloseoutState, isLoaded) => {
  return isLoaded ? state.generalExpenses : [];
});

const getLoadedSubContractors = createSelector(
  getCloseoutState,
  (state: CloseoutState) => state.subContractorsLoaded);

const getSubContractors = createSelector(
  getCloseoutState,
  getLoadedSubContractors,
  (state: CloseoutState, isLoaded) => {
  return isLoaded ? state.subContractors : [];
});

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
  getLoadedLaborTotals,
  getError,
  getAllLaborTotals,
  getSelectedLaborTotal,
  getLoadedEquipment,
  getEquipment,
  getLoadedGeneralExpenses,
  getGeneralExpenses,
  getLoadedSubContractors,
  getSubContractors,
  getLoadedFinalPricing,
  getFinalPricing
};
