import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allActiveDrawings$:Observable<Drawing[]>;
  abstract alterActionContactStatus$: Observable<boolean>;
  abstract contacts$: Observable<Contact[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract currency$: Observable<Currency>;
  abstract currencySymbol$: Observable<string>;
  abstract datePriceUpdateAvailable$: Observable<Date>;
  abstract estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  abstract isContactsPanelVisible$: Observable<boolean>;
  abstract isContactsSpinnerVisible$: Observable<boolean>;
  abstract selectedCustomer$: Observable<Customer>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract userId$: Observable<string>;
  abstract estimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  abstract isSupplierPricingEnabled$: Observable<boolean>;
  abstract isSupplierPricingUKEnabled$: Observable<boolean>;
  abstract isSupplierPricingNAMechEnabled$: Observable<boolean>;
  abstract isTopazExtendedAttributesEnabled$: Observable<boolean>;
  abstract isTopazDiscoveryNaMechEnabled$: Observable<boolean>;
  abstract isProcurementEnabled$: Observable<boolean>;
  abstract isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  abstract isPublishItemsForDistributorPricingFailure$: Observable<any>;

  abstract closeContactsPanel();
  abstract getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]>;
  abstract openContactsPanel();
  abstract saveContact(contact);
  abstract publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItem: PricingItem[]);
  }
