import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LuckinsState, LUCKINS_FEATURE_KEY } from './luckins.reducer';
import { PriceUpdateStatus } from '@hcworkspace/shared/content-providers/luckins/data-access';

// Lookup the 'luckins' feature state managed by NgRx
const getLuckinsState = createFeatureSelector<LuckinsState>(LUCKINS_FEATURE_KEY);

const getLuckinsPriceUpdates = createSelector(
  getLuckinsState,
  (state: LuckinsState) => state.priceUpdates
);

const getLuckinsPriceUpdatesAvailable = createSelector(
  getLuckinsState,
  (state: LuckinsState) => (state.priceUpdatesLoaded && state.priceUpdates.length > 0 ? true : false)
);

const getDatePriceUpdateAvailable = createSelector(
  getLuckinsState,
  (state: LuckinsState) => {
    if (state.priceUpdatesLoaded && state.priceUpdates.length > 0) {
      const dates = state.priceUpdates
        .filter(item => item.priceEffectiveDate != null)
        .map(item => {
          return new Date(item.priceEffectiveDate);
        });
      const earliestDate = dates.length === 0 ? null : new Date(Math.min.apply(null, dates));
      return earliestDate;
    }
    return null;
  }
);

const getIsPriceUpdateSuccess = createSelector(
  getLuckinsState,
  (state: LuckinsState) => state.priceUpdateStatus === PriceUpdateStatus.Success
);

const getIsPriceUpdateFailed = createSelector(
  getLuckinsState,
  (state: LuckinsState) => state.priceUpdateStatus === PriceUpdateStatus.Failed
);

const getIsPriceUpdatePending = createSelector(
  getLuckinsState,
  (state: LuckinsState) => state.priceUpdateStatus === PriceUpdateStatus.Pending
);

const getIsPriceUpdateUndefined = createSelector(
  getLuckinsState,
  (state: LuckinsState) => state.priceUpdateStatus === PriceUpdateStatus.Undefined
);

export const luckinsQuery = {
  getLuckinsPriceUpdates,
  getLuckinsPriceUpdatesAvailable,
  getDatePriceUpdateAvailable,
  getIsPriceUpdateSuccess,
  getIsPriceUpdateFailed,
  getIsPriceUpdatePending,
  getIsPriceUpdateUndefined
};
