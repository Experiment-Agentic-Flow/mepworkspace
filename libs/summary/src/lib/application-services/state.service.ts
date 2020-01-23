import { Observable } from 'rxjs';
import { Currency } from '@hcworkspace/persist';

export abstract class StateService {
  userId$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  isPriceUpdateAvailable$: Observable<Boolean>;
  datePriceUpdateAvailable$: Observable<Date>;
  currency$: Observable<Currency>;
  isUKLicense$: Observable<boolean>;
  luckinsDatePriceUpdateAvailable$: Observable<Date>;
  isLuckinsPriceUpdateAvailable$: Observable<boolean>;
  isLuckinsPriceUpdateSuccess$: Observable<boolean>;
  isLuckinsPriceUpdateFailed$: Observable<boolean>;
  isLuckinsPriceUpdatePending$: Observable<boolean>;
  isLuckinsPriceUpdateUndefined$: Observable<boolean>;

  abstract checkForPriceUpdate();
  abstract cancelCheckForPriceUpdate();
  abstract applyPriceUpdateForLuckinsItems();
}
