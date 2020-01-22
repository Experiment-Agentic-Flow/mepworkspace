import { PricedItem } from './../models/priced-item.model';
import { TakeoffSummary, TakeoffSummaryModel } from './../models/takeoff-summary.model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUMMARY_FEATURE_KEY, SummaryState } from './summary.reducer';
import { VendorView, VendorModel } from '../models/vendor.model';


const getSummaryState = createFeatureSelector<SummaryState>(SUMMARY_FEATURE_KEY);

const getSummary = createSelector(getSummaryState, state => state.summary);

const getSummaryLoaded = createSelector(getSummaryState, (state: SummaryState) => state.summaryLoaded);

const getError = createSelector(getSummaryState, (state: SummaryState) => state.error);

const getPriceUpdateStatus = createSelector(getSummaryState, state => state.priceUpdateStatus);

const getPricedItems = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.pricedItems : [];
});

const getSelectedPricedItemIds = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.selectedPricedItemIds : []
});

const getTotalMaterialCost = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.materialTotal : 0
});

const gettotalLaborHours = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  return isLoaded ? state.summary.totalLaborHours : 0
})

const getSelectedPricedItems = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState) => {
  let summary: TakeoffSummaryModel = new TakeoffSummaryModel();
  let pricedItemList = new Array<PricedItem>();
  state.summary.pricedItems.forEach(x => {
    let splitY = state.selectedPricedItemIds.toString().split(',');
    let targetX = splitY.indexOf(x.id);

    if (targetX !== -1) {
      let pricedItemTarget = state.summary.pricedItems.find(z => z.id === splitY[targetX]);
      pricedItemList.push(pricedItemTarget);
      summary.id = state.summary.id;
      summary.pricedItems = pricedItemList;
    }
  });
  return summary ? summary : null;
});


const getVendors = createSelector(getSummaryState, getSummaryLoaded, (state: SummaryState, isLoaded) => {
  let vendorViewArray = new Array<VendorView>();
  if (isLoaded) {
    if (state.summary) {
      if (state.summary.pricedItems) {
        const summarRecs = state.summary.pricedItems;

        const vendorArray = [...new Set(summarRecs.map(pi => pi.vendor))];
        vendorArray.sort();

        vendorArray.forEach(x => {
          const venViewSingle = new VendorModel();
          venViewSingle.vendor = x;
          vendorViewArray.push(venViewSingle);
        });
      }
    }
  }
  return isLoaded ? vendorViewArray : []
});

export const summaryQuery = {
  getSummaryLoaded,
  getSummary,
  getError,
  getPricedItems,
  getSelectedPricedItemIds,
  getPriceUpdateStatus,
  getVendors,
  getSelectedPricedItems,
  getTotalMaterialCost,
  gettotalLaborHours
};
