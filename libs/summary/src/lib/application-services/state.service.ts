import { Observable } from 'rxjs';
import { Currency } from '@hcworkspace/utils-common';
import { FeatureToggleData, SessionToken } from '@hcworkspace/data-models/estimate-models';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { Contact } from '@hcworkspace/contacts/data-access';


export abstract class StateService {
  userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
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
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  contacts$: Observable<Contact[]>;
  hideSystems$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;

  abstract luckinsCheckForPriceUpdate();
  abstract luckinsCancelCheckForPriceUpdate();
  abstract applyPriceUpdateForLuckinsItems();
}
