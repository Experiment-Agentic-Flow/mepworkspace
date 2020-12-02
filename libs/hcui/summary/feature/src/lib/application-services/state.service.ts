import { Observable } from 'rxjs';
import { Currency } from '@hcworkspace/utils-common';
import { SessionToken } from '@hcworkspace/data-models/estimate-models';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

export abstract class StateService {
  userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;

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
  hideSystems$: Observable<boolean>;
  isFeatureContacts$: Observable<boolean>;
  isFeatureNewSummary$: Observable<boolean>;
  contacts$: Observable<Contact[]>;

  abstract luckinsCheckForPriceUpdate();
  abstract luckinsCancelCheckForPriceUpdate();
  abstract applyPriceUpdateForLuckinsItems();
}
