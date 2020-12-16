import { Observable } from 'rxjs';
import { Currency } from '@hcworkspace/utils-common';
import { SessionToken } from '@hcworkspace/data-models/estimate-models';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;

  abstract isPriceUpdateAvailable$: Observable<Boolean>;
  abstract datePriceUpdateAvailable$: Observable<Date>;
  abstract currency$: Observable<Currency>;
  abstract currencySymbol$: Observable<string>;
  abstract isUKLicense$: Observable<boolean>;
  abstract luckinsDatePriceUpdateAvailable$: Observable<Date>;
  abstract isLuckinsPriceUpdateAvailable$: Observable<boolean>;
  abstract isLuckinsPriceUpdateSuccess$: Observable<boolean>;
  abstract isLuckinsPriceUpdateFailed$: Observable<boolean>;
  abstract isLuckinsPriceUpdatePending$: Observable<boolean>;
  abstract isLuckinsPriceUpdateUndefined$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract hideSystems$: Observable<boolean>;
  abstract isFeatureContacts$: Observable<boolean>;
  abstract isFeatureNewSummary$: Observable<boolean>;
  abstract contacts$: Observable<Contact[]>;
  abstract contentViewType$: Observable<ContentViewType>;

  abstract luckinsCheckForPriceUpdate();
  abstract luckinsCancelCheckForPriceUpdate();
  abstract applyPriceUpdateForLuckinsItems();
}
