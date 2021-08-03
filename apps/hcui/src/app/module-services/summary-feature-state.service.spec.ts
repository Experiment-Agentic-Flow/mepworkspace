import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LuckinsFacade } from '@hcworkspace/luckinsmodule';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { HideSystemsService } from '../services/hide-systems.service';
import { SummaryFeatureStateService } from './summary-feature-state.service';

fdescribe('SummaryFeatureStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicenseFlag$: EMPTY,
      isEUContent$: EMPTY,
      isCHLicenseFlag$: EMPTY,
      featureWBS$: EMPTY,
      featureNewApplicationNavigation$: EMPTY,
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
    };

    const luckinsFacadeStub = <any>{
      datePriceUpdateAvailable$: EMPTY,
      isPriceUpdatesAvailable$: EMPTY,
      isPriceUpdateSuccess$: EMPTY,
      isPriceUpdateFailed$: EMPTY,
      isPriceUpdateUndefined$: EMPTY,
      isPriceUpdatePending$: EMPTY,
      checkForPriceUpdate() { },
      cancelCheckForPriceUpdate() { },
      applyPriceUpdate() { },
    };

    const drawingFacadeStub = <any>{
      allDrawings$: EMPTY,
    };

    const contactsFacadeStub = <any>{
      contacts$: EMPTY,
      isPanelOpen$: EMPTY,
      isBusy$: EMPTY,
      alterActionContactStatus$: EMPTY,
      openPanel() { },
      closePanel() { },
      saveContact() { },
    };

    const store: Store<any> = <any>{
      select: () => { }
    };

    const contentViewTypeServiceStub = <any>{
      viewType$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        SummaryFeatureStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: LuckinsFacade, useFactory: () => luckinsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: ContactsFacade, useFactoy: () => contactsFacadeStub },
        { provide: ContentViewTypeService, useFactory: () => contentViewTypeServiceStub },
        { provide: Store, useFactory: () => store },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SummaryFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "sessionToken$" to value of "sessionToken$" observale in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "userId$" to value of "userId$" observale in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.userId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isUkLicense$" to the value of "isUkLicenseFlag$ flag in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isUKLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isEUContent$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isEUContent$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isCHLicense" to value of "isCHLicenseFlag" flag in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isCHLicense$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "hideSystem$ to value of "checkHideSystem in the hide system service', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.hideSystems$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "selectedEstimateId$" to value of "selectedEstimateId$" in the estimates facade', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.selectedEstimate$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "selectedEstimate$" to value of "selectedEstimate$" observable in the estimates facade', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.selectedEstimate$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isFeatureWbs$" to vlaue of "featureWBS$" in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureWBS$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isFeatureWbs$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "luckinsDatePriceUpdateAvailable$" to value of "datePriceUpdateAvailable$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.datePriceUpdateAvailable$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.luckinsDatePriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isLuckinsPriceUpdateAvailable$" to value of "isPriceUpdatesAvailable$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdatesAvailable$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isLuckinsPriceUpdateSuccess$ " to value of "isPriceUpdateSuccess$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdateSuccess$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateSuccess$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isLuckinsPriceUpdateFailed$" to value of "isPriceUpdateFailed$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdateFailed$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateFailed$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isLuckinsPriceUpdateUndefined$" to value of "isPriceUpdateUndefined" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdateUndefined$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdateUndefined$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isLuckinsPriceUpdatePending$" to value of "isPriceUpdatePending$" in the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    luckinsFacade.isPriceUpdatePending$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isLuckinsPriceUpdatePending$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "allDrawings$" to value of "allDrawings$" in the drawing facade', () => {
    const drawingFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.allDrawings$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "featureNewApplicationNavigation" to value of "featureNewApplicationNavigation" in the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewApplicationNavigation$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.featureNewApplicationNavigation$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "contacts$" to value of "contacts$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.contacts$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.contacts$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isContactsPanelVisible$" to value of "isPanelOpen$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.isPanelOpen$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isContactsPanelVisible$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "isContactsSpinnerVisible$" to value of "isBusy$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.isBusy$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isContactsSpinnerVisible$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "alterActionContactStatus$" to value of "alterActionContactStatus$" in the contacts facade', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    contactsFacade.alterActionContactStatus$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.alterActionContactStatus$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should set "contentViewType$" to value of "viewType$" in the content view type service', () => {
    const contentView = TestBed.inject(ContentViewTypeService);
    contentView.viewType$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.contentViewType$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "selectedCustomer" to value of "selectedCustomer" in the content view type service', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.selectedCustomer$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should call the checkForPriceUpdate within the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    spyOn(luckinsFacade, 'checkForPriceUpdate');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.luckinsCheckForPriceUpdate();

    expect(luckinsFacade.applyPriceUpdate).toHaveBeenCalled();
  });

  it('should call the cancelCheckPriceUpdate from the luckins facade', () => {
    const luckinsFacade = TestBed.inject(LuckinsFacade);
    spyOn(luckinsFacade, 'cancelCheckForPriceUpdate');

    const service = TestBed.inject(SummaryFeatureStateService);
    service.luckinsCancelCheckForPriceUpdate();

    expect(luckinsFacade.checkForPriceUpdate).toHaveBeenCalled();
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
    service.saveContact(<any>{});

    expect(contactsFacade.saveContact).toHaveBeenCalledWith({});
  });

  it('should get the currency$ from estimate facade and return the currency symbol', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.currency$ = of(<any>{});

    const result = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('should set "datePriceUpdateAvailable$" to value of "selectedEstimate$" in the estimate facade', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.datePriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({});
  });

  it('should set "isPriceUpdateAvailable" to value of "selectedEstimate$" in the estimate facade', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of(<any>{});

    const emits = [];
    const subject = TestBed.inject(SummaryFeatureStateService);
    subject.isPriceUpdateAvailable$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
});
