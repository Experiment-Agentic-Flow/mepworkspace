import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';

import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({ providedIn: 'root' })
export class SummaryFeatureStateService extends StateService {
  allActiveDrawings$: Observable<Drawing[]>;
  alterActionContactStatus$: Observable<boolean>;
  contacts$: Observable<Contact[]>;
  contentViewType$: Observable<ContentViewType>;
  currency$: Observable<Currency>;
  currencySymbol$: Observable<string>;
  datePriceUpdateAvailable$: Observable<Date>;
  drawings$: Observable<Drawing>;
  estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  estimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  isContactsPanelVisible$: Observable<boolean>;
  isContactsSpinnerVisible$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
  userEmail$: Observable<string>;
  userId$: Observable<string>;
  userName$: Observable<string>;
  isSupplierPricingEnabled$: Observable<boolean>;
  isSupplierPricingUKEnabled$: Observable<boolean>;
  isSupplierPricingNAMechEnabled$: Observable<boolean>;
  isTopazExtendedAttributesEnabled$: Observable<boolean>;
  isTopazDiscoveryNaMechEnabled$: Observable<boolean>;
  isProcurementEnabled$: Observable<boolean>;
  isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  isPublishItemsForDistributorPricingFailure$: Observable<any>;

  constructor(
    hcuiEstimatesFacade: HcuiEstimatesFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    licenseFacade: LicenseFacade,
    customerFacade: CustomerFacade,
    private contactsFacade: ContactsFacade,
    private drawingFacade: DrawingsFacade,
    contentViewTypeService: ContentViewTypeService,
    private distributorPricingFacade: DistributorPricingFacade,
    private wbsFacade: WbsFacade
  ) {
    super();
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
    this.userId$ = mepAuthenticateFacade.userId$;
    this.currency$ = hcuiEstimatesFacade.currency$;
    this.currencySymbol$ = this.currency$.pipe(
      filter((currency) => !!currency),
      map((currency) => {
        return getCurrencySymbol(currency.toString(), 'narrow');
      })
    );
    this.estimateWbsTrees$ = hcuiEstimatesFacade.wbsTreeList$;
    this.isSupplierPricingEnabled$ = licenseFacade.featureTruEstCXSupplierPricing$;
    this.isSupplierPricingUKEnabled$ = licenseFacade.featureTruEstCXSupplierPricingUK$;
    this.isSupplierPricingNAMechEnabled$ = licenseFacade.featureTruEstCXSupplierPricingNAMech$;
    this.isTopazExtendedAttributesEnabled$ = licenseFacade.featureTopazExtendedAttributes$;
    this.isTopazDiscoveryNaMechEnabled$ = licenseFacade.featureDevTopazDiscoveryNAMech$;
    this.isProcurementEnabled$ = licenseFacade.featureProcurement$;
    this.selectedEstimateId$ = hcuiEstimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = hcuiEstimatesFacade.selectedEstimate$;
    this.estimatePhysicalDrawings$ = hcuiEstimatesFacade.selectedEstimatePhysicalDrawings$;
    this.allActiveDrawings$ = this.drawingFacade.allActiveDrawings$;
    this.datePriceUpdateAvailable$ = hcuiEstimatesFacade.selectedEstimate$.pipe(
      take(1),
      map((e) => e.datePriceUpdateAvailable)
    );

    this.contacts$ = contactsFacade.contacts$;
    this.isContactsPanelVisible$ = contactsFacade.isPanelOpen$;
    this.isContactsSpinnerVisible$ = contactsFacade.isBusy$;
    this.alterActionContactStatus$ = contactsFacade.alterActionContactStatus$;

    this.contentViewType$ = contentViewTypeService.viewType$;

    this.selectedCustomer$ = customerFacade.selectedCustomer$;
    this.isPublishItemsForDistributorPricingSuccess$ = this.distributorPricingFacade.isPublishPricingItemsSuccess$;
    this.isPublishItemsForDistributorPricingFailure$ = this.distributorPricingFacade.isPublishPricingItemsFailure$;
  }

  getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.wbsFacade.getTreeIdColors(treeIds);
  }

  openContactsPanel() {
    this.contactsFacade.openPanel();
  }

  closeContactsPanel() {
    this.contactsFacade.closePanel();
  }

  saveContact(contact: Contact) {
    this.contactsFacade.saveContact(contact);
  }

  publishItemsForDistributorPricing(applicationId: string, aggregateId: string, pricingItems: PricingItem[]) {
    this.distributorPricingFacade.publishPricingItems(applicationId, aggregateId, pricingItems);
  }
}
