import { async, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SummaryFacade } from '../../../+state/summary.facade';
import { of, BehaviorSubject } from 'rxjs';
import { PriceUpdateInformationBoxComponent } from './price-update-information-box.component';
import { Component, Input, Output, EventEmitter, Directive } from '@angular/core';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxButtonTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { StateService } from '../../../application-services/state.service';
import { PriceUpdateStatus } from '../../../models/price-update-status.enum';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContentDataFacade } from '@hcworkspace/content-data';
import { LicenseFacade } from '@hcworkspace/persist';

// tslint:disable-next-line: component-selector
@Component({ selector: 'trimble-info-box', template: '<ng-content></ng-content>' })
  class InfoBoxTestDoubleComponent {
    @Input() boxType: 'info' | 'warning' = 'info';
    @Input() headerText;
    @Input() visible;
    @Input() actionText;
    @Output() actionClicked = new EventEmitter<any>();
  }

  const licenseFacadeStub = <any> {
    isUkLicenseFlag$: of()
  };

  const contentDataFacadeStub = <any> {
    datePriceUpdateAvailable$: of(),
    priceUpdatesAvailable$: of()
  }

  describe('PriceUpdateInformationBoxComponent', () => {

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule, TranslocoModule, TranslocoLocaleModule.init()],
      declarations: [ PriceUpdateInformationBoxComponent, InfoBoxTestDoubleComponent],
      providers: [
        { provide: StateService, useFactory: () => ({}) },
        { provide: SummaryFacade, useFactory: () => ({ }) },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ContentDataFacade, useFactory: () => contentDataFacadeStub }
      ]
    })
    .compileComponents();
  }));

  describe('template', () => {

    it('should display the info box as type info by default', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];


      expect(infoBoxStub.boxType).toBe('info');
    });

    it('should always display the price update notification box once a pricing update has occured', () => {
      const stateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);

      const contentDataFacade: ContentDataFacade = TestBed.get(ContentDataFacade);
      contentDataFacade.isPriceUpdatesAvailable$ = of(false);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      let infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();

      stateService.isPriceUpdateAvailable$ = of(false);
      fixture.detectChanges();

      infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should emit an update prices event when the update prices action was clicked', ()=> {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      fixture.componentInstance.updatePricesClicked.emit = jasmine.createSpy('emit');

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();

      expect(fixture.componentInstance.updatePricesClicked.emit).toHaveBeenCalled();

    });

    it('should display the update available date in the correct format', () => {

      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);

      const contentDataFacade: ContentDataFacade = TestBed.get(ContentDataFacade);
      contentDataFacade.datePriceUpdateAvailable$ = of(null);

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('10/5/2019');
    });

    it('should display the available update date when a price update is available until update prices has been clicked', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);

      const contentDataFacade: ContentDataFacade = TestBed.get(ContentDataFacade);
      contentDataFacade.datePriceUpdateAvailable$ = of(null);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      let updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('10/5/2019');

      fixture.detectChanges();
      updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");

      expect(updateDate).toBeTruthy();

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();
      fixture.detectChanges();

      updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate).toBeFalsy();
    });

    it('should display a message that the prices are up to date when the price update was succesfull', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Success);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const successMessage = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-success']");
      expect(successMessage).toBeTruthy();
    });

    it('should retain the success message after the update has been applied and summary is refreshed', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of();

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = new BehaviorSubject(PriceUpdateStatus.Success);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      let updateSuccess = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-success']");
      expect(updateSuccess).toBeTruthy();

      (<BehaviorSubject<any>>summaryFacade.priceUpdateStatus$).next(PriceUpdateStatus.Undefined);
      fixture.detectChanges();

      updateSuccess = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-success']");
      expect(updateSuccess).toBeTruthy();
    });

    it('should display a message that the prices failed to update when the price update fails', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Failed);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const failureMessage = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-failed']");
      expect(failureMessage).toBeTruthy();
    });

    it('should retain the failure message after the update has been applied and summary is refreshed', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of();

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = new BehaviorSubject(PriceUpdateStatus.Failed);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      let updateFailed = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-failed']");
      expect(updateFailed).toBeTruthy();

      (<BehaviorSubject<any>>summaryFacade.priceUpdateStatus$).next(PriceUpdateStatus.Undefined);
      fixture.detectChanges();

      updateFailed = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-failed']");
      expect(updateFailed).toBeTruthy();
    });

    it('should display the info box as type error when the price update fails', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Failed);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];


      expect(infoBoxStub.boxType).toBe('error');
    });

    it('should disable the price update button after it has been clicked', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();
      fixture.detectChanges();

      const updatePricesButton = fixture.debugElement
                .queryAll(By.directive(DxButtonTestDoubleComponent))
                .map(e => e.injector.get(DxButtonTestDoubleComponent))[0];

      expect(updatePricesButton.disabled).toBeTruthy();
    });
  });
});
