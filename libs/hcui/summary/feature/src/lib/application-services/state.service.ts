import { Observable } from 'rxjs';
import { Currency } from '@hcworkspace/utils-common';
import { Contact, PhysicalDrawing, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Customer } from '@hcworkspace/shared/mep-license/data-access';
import { Estimate } from '@hcworkspace/shared/estimates/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import {
  PricingItem
} from '@hcworkspace/shared/content/distributor/pricing/model';

export abstract class StateService {
  abstract alterActionContactStatus$: Observable<boolean>;
  abstract contacts$: Observable<Contact[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract currency$: Observable<Currency>;
  abstract currencySymbol$: Observable<string>;
  abstract datePriceUpdateAvailable$: Observable<Date>;
  abstract estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  abstract hideSystems$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract isContactsPanelVisible$: Observable<boolean>;
  abstract isContactsSpinnerVisible$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isLuckinsPriceUpdateAvailable$: Observable<boolean>;
  abstract isLuckinsPriceUpdateFailed$: Observable<boolean>;
  abstract isLuckinsPriceUpdatePending$: Observable<boolean>;
  abstract isLuckinsPriceUpdateSuccess$: Observable<boolean>;
  abstract isLuckinsPriceUpdateUndefined$: Observable<boolean>;
  abstract isPriceUpdateAvailable$: Observable<boolean>;
  abstract isUKLicense$: Observable<boolean>;
  abstract luckinsDatePriceUpdateAvailable$: Observable<Date>;
  abstract selectedCustomer$: Observable<Customer>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract userId$: Observable<string>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract estimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  abstract isSupplierPricingEnabled$: Observable<boolean>;
  abstract isSplitPriceLabourUnitEnabled$: Observable<boolean>;
  abstract isProcurementEnabled$: Observable<boolean>;
  abstract isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  abstract isPublishItemsForDistributorPricingFailure$: Observable<any>;

  abstract applyPriceUpdateForLuckinsItems();
  abstract closeContactsPanel();
  abstract getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]>;
  abstract luckinsCancelCheckForPriceUpdate();
  abstract luckinsCheckForPriceUpdate();
  abstract openContactsPanel();
  abstract saveContact(contact);
  abstract publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItem: PricingItem[]);
}
