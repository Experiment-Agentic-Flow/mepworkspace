import { TestBed } from '@angular/core/testing';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { LuckinsFacade } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { HideSystemsService } from '../services/hide-systems.service';
import { SummaryFeatureStateService } from './summary-feature-state.service';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('SummaryFeatureStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicenseFlag$: EMPTY,
      isEUContent$: EMPTY,
      isCHLicenseFlag$: EMPTY,
      featureTruEstCXSupplierPricing$: EMPTY,
      featureTruEstCXSupplierPricingUK$: EMPTY,
    };

    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      },
    };

    const mepAuthenticateFacadeStub = <any>{
      sessionToken$: EMPTY,
      userId$: EMPTY,
    };

    const estimatesFacadeStub = <any>{
      selectedEstimateId$: EMPTY,
      selectedEstimate$: EMPTY,
      currency$: of('USD'),
      wbsTreeList$: EMPTY,
    };

    const luckinsFacadeStub = <any>{
      datePriceUpdateAvailable$: EMPTY,
      isPriceUpdatesAvailable$: EMPTY,
      isPriceUpdateSuccess$: EMPTY,
      isPriceUpdateFailed$: EMPTY,
      isPriceUpdateUndefined$: EMPTY,
      isPriceUpdatePending$: EMPTY,
      checkForPriceUpdate() {},
      cancelCheckForPriceUpdate() {},
      applyPriceUpdate() {},
    };

    const drawingFacadeStub = <any>{
      allDrawings$: EMPTY,
    };

    const contactsFacadeStub = <any>{
      contacts$: EMPTY,
      isPanelOpen$: EMPTY,
      isBusy$: EMPTY,
      alterActionContactStatus$: EMPTY,
      openPanel() {},
      closePanel() {},
      saveContact() {},
    };

    const customerFacadeStub = <any>{
      sku$: EMPTY,
    };

    const store: Store<any> = <any>{
      select: () => {},
    };

    const contentViewTypeServiceStub = <any>{
      viewType$: EMPTY,
    };

    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      publishPricingItems: () => {},
    });

    const wbsFacadeStub = <any>{
      getTreeIdColors() {},
    };

    const projectsFacadeStub = <any>{
      get selectedProject$() {
        return EMPTY;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        SummaryFeatureStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: LuckinsFacade, useFactory: () => luckinsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: ContactsFacade, useFactoy: () => contactsFacadeStub },
        { provide: ContentViewTypeService, useFactory: () => contentViewTypeServiceStub },
        { provide: Store, useFactory: () => store },
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        {
          provide: ProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SummaryFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "sessionToken$" to value of "sessionToken$" observale in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });

  it('should set "userId$" to value of "userId$" observale in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of('User Id');

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.userId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('User Id');
  });

  it('should set "isUkLicense$" to the value of "isUkLicenseFlag$ flag in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isUKLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isEUContent$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isEUContent$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isCHLicense" to value of "isCHLicenseFlag" flag in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isCHLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "hideSystem$ to value of "checkHideSystem in the hide system service', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.hideSystems$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "selectedEstimateId$" to value of "selectedEstimateId$" in the estimates facade', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('Estimate Id 1');

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.selectedEstimateId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Estimate Id 1');
  });

  it('should set "selectedEstimate$" to value of "selectedEstimate$" observable in the estimates facade', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ id: 'Estimate Id 1', estimateid: 'Estimate Id 1' });

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.selectedEstimate$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ id: 'Estimate Id 1', estimateid: 'Estimate Id 1' });
  });

  it('should set estimatePhysicalDrawings$ from estimatesFacade selectedEstimatePhysicalDrawings$', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const expectedDrawings: PhysicalDrawing[] = [
      <PhysicalDrawing>{
        name: 'drawing1',
        id: '1234',
      },
    ];
    estimatesFacade.selectedEstimatePhysicalDrawings$ = of(expectedDrawings);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.estimatePhysicalDrawings$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(expectedDrawings);
  });

  it('should set "luckinsDatePriceUpdateAvailable$" to value of "datePriceUpdateAvailable$" in the luckins facade', () => {
    const expectedDate = new Date();
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.datePriceUpdateAvailable$ = of(expectedDate);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.luckinsDatePriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(expectedDate);
  });

  it('should set "isLuckinsPriceUpdateAvailable$" to value of "isPriceUpdatesAvailable$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdatesAvailable$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isLuckinsPriceUpdateSuccess$ " to value of "isPriceUpdateSuccess$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdateSuccess$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateSuccess$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isLuckinsPriceUpdateFailed$" to value of "isPriceUpdateFailed$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdateFailed$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateFailed$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isLuckinsPriceUpdateUndefined$" to value of "isPriceUpdateUndefined" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdateUndefined$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateUndefined$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isLuckinsPriceUpdatePending$" to value of "isPriceUpdatePending$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdatePending$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdatePending$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "allDrawings$" to value of "allDrawings$" in the drawing facade', () => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = of(<any>[{ id: 'Drawing Id 1' }]);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.allDrawings$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([{ id: 'Drawing Id 1' }]);
  });

  it('should set "contacts$" to value of "contacts$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.contacts$ = of(<any>[{ id: 'Contact id 1' }]);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.contacts$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([{ id: 'Contact id 1' }]);
  });

  it('should set "isContactsPanelVisible$" to value of "isPanelOpen$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.isPanelOpen$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isContactsPanelVisible$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isContactsSpinnerVisible$" to value of "isBusy$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.isBusy$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isContactsSpinnerVisible$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "alterActionContactStatus$" to value of "alterActionContactStatus$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.alterActionContactStatus$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.alterActionContactStatus$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "contentViewType$" to value of "viewType$" in the content view type service', () => {
    const contentView = TestBed.inject(ContentViewTypeService);
    contentView.viewType$ = of(ContentViewType.NAElectrical);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.contentViewType$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(ContentViewType.NAElectrical);
  });

  it('should set "selectedCustomer" to value of "selectedCustomer" in the content view type service', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{ accountId: 'Account Id' });

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.selectedCustomer$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accountId: 'Account Id' });
  });

  it('should set "estimateWbsTrees$" to value of "wbsTreeList$" from the estimates facade', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const wbsTreeList = <any>[{ id: 'treeId', name: 'treeName', color: 'red' }];

    estimatesFacade.wbsTreeList$ = of(wbsTreeList);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.estimateWbsTrees$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(wbsTreeList);
  });

  it('should call the checkForPriceUpdate within the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    spyOn(luckinsFacade, 'checkForPriceUpdate');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.luckinsCheckForPriceUpdate();

    expect(luckinsFacade.checkForPriceUpdate).toHaveBeenCalled();
  });

  it('should call the cancelCheckPriceUpdate from the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    spyOn(luckinsFacade, 'cancelCheckForPriceUpdate');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.luckinsCancelCheckForPriceUpdate();

    expect(luckinsFacade.cancelCheckForPriceUpdate).toHaveBeenCalled();
  });

  it('should call the applyPriceUpdate from the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    spyOn(luckinsFacade, 'applyPriceUpdate');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.applyPriceUpdateForLuckinsItems();

    expect(luckinsFacade.applyPriceUpdate).toHaveBeenCalled();
  });

  it('should open panel for contacts when openContactsPanel is called', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    spyOn(contactsFacade, 'openPanel');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.openContactsPanel();

    expect(contactsFacade.openPanel).toHaveBeenCalled();
  });

  it('should close panel for contacts when closeContactsPanel is called', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    spyOn(contactsFacade, 'closePanel');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.closeContactsPanel();

    expect(contactsFacade.closePanel).toHaveBeenCalled();
  });

  it('should save contacts when the saveContact is called', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    spyOn(contactsFacade, 'saveContact');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.saveContact(<any>{ id: 'Contact Id 1' });

    expect(contactsFacade.saveContact).toHaveBeenCalledWith({ id: 'Contact Id 1' } as Contact);
  });

  it('should get the currency$ from estimate facade and return the currency symbol', () => {
    const subject = TestBed.inject(SummaryFeatureStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('should set "datePriceUpdateAvailable$" to value of "selectedEstimate$" in the estimate facade', () => {
    const expectedDate = new Date();
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    estimateFacade.selectedEstimate$ = of(<any>{ datePriceUpdateAvailable: expectedDate });

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.datePriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(expectedDate);
  });

  it('should set "isPriceUpdateAvailable" to value of "selectedEstimate$" in the estimate facade', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    estimateFacade.selectedEstimate$ = of(<any>{ priceUpdateAvailable: true });

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isPriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  it('should set "isSupplierPricingEnabled$" to value of "featureTruEstCXSupplierPricing$" from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTruEstCXSupplierPricing$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isSupplierPricingEnabled$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isSupplierPricingUKEnabled$" to value of "featureTruEstCXSupplierPricingUK$" from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTruEstCXSupplierPricingUK$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isSupplierPricingUKEnabled$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should publish items for getting distributor pricing', () => {
    const pricingItems = [<PricingItem>{ identifier: '1' }, <PricingItem>{ identifier: '2' }];
    const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
    spyOn(distributorPricingFacade, 'publishPricingItems');

    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.publishItemsForDistributorPricing('hcui', 'estimate-id-1', pricingItems);

    expect(distributorPricingFacade.publishPricingItems).toHaveBeenCalledWith('hcui', 'estimate-id-1', pricingItems);
  });

  it('should call getTreeIdColors from wbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const exportSpy = spyOn(wbsFacade, 'getTreeIdColors');

    const subject: SummaryFeatureStateService = TestBed.inject(SummaryFeatureStateService);
    const treeIds: string[] = ['1', '2'];

    subject.getWorkBreakdownTreeIdColors(treeIds);

    expect(exportSpy).toHaveBeenCalledWith(treeIds);
  });

  it('should set "isTrialCustomer$" to false when the selected customer sku is not trial', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.sku$ = of('SUB-TRUEST-12M');

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isTrialCustomer$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeFalsy();
  });

  it('should set "isTrialCustomer$" to true when the selected customer sku is trial', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.sku$ = of('SOF-TRUEST-TRIAL');

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isTrialCustomer$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs$ with licenseFacade.featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevBreadcrumbs$ = of(testcase);
      const subject: SummaryFeatureStateService = TestBed.inject(SummaryFeatureStateService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should set selectedProject$ with projectsFacade.selectedProject$', () => {
    const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
    const selectedProject: ProjectResponse = <any>{
      id: 'id',
      name: 'project name',
    };
    spyOnProperty(projectsFacade, 'selectedProject$').and.returnValue(of(selectedProject));

    const service: SummaryFeatureStateService = TestBed.inject(SummaryFeatureStateService);
    const result = [];
    service.selectedProject$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(selectedProject);
  });
});
