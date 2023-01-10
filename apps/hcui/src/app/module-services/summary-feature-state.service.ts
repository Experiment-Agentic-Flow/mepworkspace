import { HideSystemsService } from '../services/hide-systems.service';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';

import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/summary/feature';
import { StateService as SummaryStateServiceDataAccess } from '@hcworkspace/hcui/summary/data-access';
import { LuckinsFacade } from '@hcworkspace/hcui/legacy/luckinsmodule';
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
import { environment } from '../../environments/environment';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

@Injectable({ providedIn: 'root' })
export class SummaryFeatureStateService extends StateService implements SummaryStateServiceDataAccess {
  allDrawings$: Observable<Drawing[]>;
  alterActionContactStatus$: Observable<boolean>;
  contacts$: Observable<Contact[]>;
  contentViewType$: Observable<ContentViewType>;
  currency$: Observable<Currency>;
  currencySymbol$: Observable<string>;
  datePriceUpdateAvailable$: Observable<Date>;
  drawings$: Observable<Drawing>;
  estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  estimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  hideSystems$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;
  isContactsPanelVisible$: Observable<boolean>;
  isContactsSpinnerVisible$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isLuckinsPriceUpdateAvailable$: Observable<boolean>;
  isLuckinsPriceUpdateFailed$: Observable<boolean>;
  isLuckinsPriceUpdatePending$: Observable<boolean>;
  isLuckinsPriceUpdateSuccess$: Observable<boolean>;
  isLuckinsPriceUpdateUndefined$: Observable<boolean>;
  isPriceUpdateAvailable$: Observable<boolean>;
  isUKLicense$: Observable<boolean>;
  luckinsDatePriceUpdateAvailable$: Observable<Date>;
  selectedCustomer$: Observable<Customer>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
  userEmail$: Observable<string>;
  userId$: Observable<string>;
  userName$: Observable<string>;
  isSupplierPricingEnabled$: Observable<boolean>;
  isSupplierPricingUKEnabled$: Observable<boolean>;
  isProcurementEnabled$: Observable<boolean>;
  isPublishItemsForDistributorPricingSuccess$: Observable<any>;
  isPublishItemsForDistributorPricingFailure$: Observable<any>;
  isTrialCustomer$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse>;
  featureDevBreadcrumbs$: Observable<boolean>;

  constructor(
    hcuiEstimatesFacade: HcuiEstimatesFacade,
    mepAuthenticateFacade: MepAuthenticateFacade,
    licenseFacade: LicenseFacade,
    customerFacade: CustomerFacade,
    private contactsFacade: ContactsFacade,
    private luckinsFacade: LuckinsFacade,
    private hideSystemsService: HideSystemsService,
    private drawingFacade: DrawingsFacade,
    contentViewTypeService: ContentViewTypeService,
    private distributorPricingFacade: DistributorPricingFacade,
    private wbsFacade: WbsFacade,
    private projectsFacade: ProjectsFacade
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
    this.isUKLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.isSupplierPricingEnabled$ = licenseFacade.featureTruEstCXSupplierPricing$;
    this.isSupplierPricingUKEnabled$ = licenseFacade.featureTruEstCXSupplierPricingUK$;
    this.isProcurementEnabled$ = licenseFacade.featureProcurement$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.selectedEstimateId$ = hcuiEstimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = hcuiEstimatesFacade.selectedEstimate$;
    this.estimatePhysicalDrawings$ = hcuiEstimatesFacade.selectedEstimatePhysicalDrawings$;
    this.luckinsDatePriceUpdateAvailable$ = luckinsFacade.datePriceUpdateAvailable$;
    this.isLuckinsPriceUpdateAvailable$ = luckinsFacade.isPriceUpdatesAvailable$;
    this.isLuckinsPriceUpdateSuccess$ = luckinsFacade.isPriceUpdateSuccess$;
    this.isLuckinsPriceUpdateFailed$ = luckinsFacade.isPriceUpdateFailed$;
    this.isLuckinsPriceUpdateUndefined$ = luckinsFacade.isPriceUpdateUndefined$;
    this.isLuckinsPriceUpdatePending$ = luckinsFacade.isPriceUpdatePending$;
    this.allDrawings$ = this.drawingFacade.allDrawings$;
    this.datePriceUpdateAvailable$ = hcuiEstimatesFacade.selectedEstimate$.pipe(
      take(1),
      map((e) => e.datePriceUpdateAvailable)
    );
    this.isPriceUpdateAvailable$ = hcuiEstimatesFacade.selectedEstimate$.pipe(
      take(1),
      map((e) => e.priceUpdateAvailable as boolean)
    );

    this.contacts$ = contactsFacade.contacts$;
    this.isContactsPanelVisible$ = contactsFacade.isPanelOpen$;
    this.isContactsSpinnerVisible$ = contactsFacade.isBusy$;
    this.alterActionContactStatus$ = contactsFacade.alterActionContactStatus$;

    this.contentViewType$ = contentViewTypeService.viewType$;

    this.selectedCustomer$ = customerFacade.selectedCustomer$;
    this.isPublishItemsForDistributorPricingSuccess$ = this.distributorPricingFacade.isPublishPricingItemsSuccess$;
    this.isPublishItemsForDistributorPricingFailure$ = this.distributorPricingFacade.isPublishPricingItemsFailure$;
    this.isTrialCustomer$ = customerFacade.sku$.pipe(
      take(1),
      map((selectedCustomerSku) => {
        return environment.productSKUs.filter((productSKU) => productSKU.sku === selectedCustomerSku).length === 0
          ? true
          : false;
      })
    );
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.featureDevBreadcrumbs$ = licenseFacade.featureDevBreadcrumbs$;
  }

  getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.wbsFacade.getTreeIdColors(treeIds);
  }

  luckinsCheckForPriceUpdate() {
    this.luckinsFacade.checkForPriceUpdate();
  }

  luckinsCancelCheckForPriceUpdate() {
    this.luckinsFacade.cancelCheckForPriceUpdate();
  }

  applyPriceUpdateForLuckinsItems() {
    this.luckinsFacade.applyPriceUpdate();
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
