import { waitForAsync, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, BehaviorSubject } from 'rxjs';
import { PriceUpdateInformationBoxComponent } from './price-update-information-box.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxButtonTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { StateService } from '../../../application-services/state.service';
import { PriceUpdateStatus } from '../../../../../../data-access/src/lib/models/price-update-status.enum';
import { TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

// eslint-disable-next-line @angular-eslint/component-selector
@Component({ selector: 'trimble-info-box', template: '<ng-content></ng-content>' })
class InfoBoxTestDoubleComponent {
  @Input() boxType: 'info' | 'warning' = 'info';
  @Input() headerText;
  @Input() visible;
  @Input() actionText;
  @Output() actionClicked = new EventEmitter<any>();
}

describe('PriceUpdateInformationBoxComponent', () => {
  const stateServiceStub = <any>{
    isPriceUpdateAvailable$: of(),
    datePriceUpdateAvailable$: of(),
    isUKLicense$: of(false),
    isEUContent$: of(false),
    luckinsDatePriceUpdateAvailable$: of(false),
    isLuckinsPriceUpdateAvailable$: of(false),
    isLuckinsPriceUpdateSuccess$: of(false),
    isLuckinsPriceUpdateFailed$: of(false),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
      declarations: [PriceUpdateInformationBoxComponent, InfoBoxTestDoubleComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SummaryFacade, useFactory: () => ({}) },
      ],
    }).compileComponents();
  }));

  describe('template', () => {
    it('should display the info box as type info by default', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.isLuckinsPriceUpdateFailed$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.boxType).toBe('info');
    });

    it('should always display the price update notification box once a pricing update has occured for a US license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.isEUContent$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      let infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();

      stateService.isPriceUpdateAvailable$ = of(false);
      fixture.detectChanges();

      infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should always display the price update notification box if a price update is available for a UK/CH license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isEUContent$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should emit an update prices event when the update prices action was clicked', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      fixture.componentInstance.updatePricesClicked.emit = jasmine.createSpy('emit');

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();

      expect(fixture.componentInstance.updatePricesClicked.emit).toHaveBeenCalled();
    });

    it('should display the update available date in the correct format', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.luckinsDatePriceUpdateAvailable$ = of(null);
      stateService.isEUContent$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('10/5/2019');
    });

    it('should display the available update date when a price update is available until update prices has been clicked', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.luckinsDatePriceUpdateAvailable$ = of(null);
      stateService.isEUContent$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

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

    it('should display a message that the prices are up to date when the price update was succesfull for bds items', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.isEUContent$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateSuccess$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Success);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const successMessage = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-success']");
      expect(successMessage).toBeTruthy();
    });

    it('should display a message that the prices are up to date when the price update was succesfull for luckins items', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(true);
      stateService.luckinsDatePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.isLuckinsPriceUpdateSuccess$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const successMessage = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-success']");
      expect(successMessage).toBeTruthy();
    });

    it('should retain the success message after the update has been applied and summary is refreshed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of();

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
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

    it('should display a message that the prices failed to update when the price update fails for bds items', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateFailed$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Failed);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const failureMessage = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-failed']");
      expect(failureMessage).toBeTruthy();
    });

    it('should display a message that the prices failed to update when the price update fails for luckins items', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(true);
      stateService.luckinsDatePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));
      stateService.isLuckinsPriceUpdateFailed$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const failureMessage = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-failed']");
      expect(failureMessage).toBeTruthy();
    });

    it('should retain the failure message after the update has been applied and summary is refreshed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of();

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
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
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Failed);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const infoBoxStub = fixture.debugElement
        .queryAll(By.directive(InfoBoxTestDoubleComponent))
        .map((e) => e.injector.get(InfoBoxTestDoubleComponent))[0];

      expect(infoBoxStub.boxType).toBe('error');
    });

    it('should disable the price update button after it has been clicked', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();
      fixture.detectChanges();

      const updatePricesButton = fixture.debugElement
        .queryAll(By.directive(DxButtonTestDoubleComponent))
        .map((e) => e.injector.get(DxButtonTestDoubleComponent))[0];

      expect(updatePricesButton.disabled).toBeTruthy();
    });

    it('should return datePriceUpdateAvailable if it is a US license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);
      const expectedDate = new Date('12/12/12');
      stateService.datePriceUpdateAvailable$ = of(expectedDate);
      stateService.luckinsDatePriceUpdateAvailable$ = of(null);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      const component = fixture.componentInstance;

      let resultDate;
      component.priceUpdateDate$.subscribe((result) => (resultDate = result));

      fixture.detectChanges();

      expect(resultDate).toEqual(expectedDate);
    });

    it('should return luckinsDatePriceUpdateAvailable if it is a UK/CH license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      stateService.datePriceUpdateAvailable$ = of(null);
      const expectedDate = new Date('12/12/12');
      stateService.luckinsDatePriceUpdateAvailable$ = of(expectedDate);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      const component = fixture.componentInstance;

      let resultDate;
      component.priceUpdateDate$.subscribe((result) => (resultDate = result));

      fixture.detectChanges();

      expect(resultDate).toEqual(expectedDate);
    });

    it('should return isPriceUpdateAvailable if it is a US license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);
      const expected = true;
      stateService.isPriceUpdateAvailable$ = of(expected);
      stateService.isLuckinsPriceUpdateAvailable$ = of(null);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      const component = fixture.componentInstance;

      let isPriceUpdateAvailable;
      component.isPriceUpdateAvailable$.subscribe((result) => (isPriceUpdateAvailable = result));

      fixture.detectChanges();

      expect(isPriceUpdateAvailable).toEqual(expected);
    });

    it('should return isLuckinsPriceUpdateAvailable if it is a UK/CH license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      const expected = true;
      stateService.isPriceUpdateAvailable$ = of(null);
      stateService.isLuckinsPriceUpdateAvailable$ = of(expected);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      const component = fixture.componentInstance;

      let isPriceUpdateAvailable;
      component.isPriceUpdateAvailable$.subscribe((result) => (isPriceUpdateAvailable = result));

      fixture.detectChanges();

      expect(isPriceUpdateAvailable).toEqual(expected);
    });

    it('should return luckinsPriceUpdateSuccess$ if it is isLuckinsPriceUpdateSuccess true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLuckinsPriceUpdateSuccess$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Success);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      const component = fixture.componentInstance;

      let luckinsPriceUpdateSuccess;
      component.luckinsPriceUpdateSuccess$.subscribe((result) => (luckinsPriceUpdateSuccess = result));

      fixture.detectChanges();

      expect(luckinsPriceUpdateSuccess).toEqual(true);
    });

    it('should return luckinsPriceUpdateFailure$ if it is isLuckinsPriceUpdateFailed true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLuckinsPriceUpdateFailed$ = of(true);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Failed);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      const component = fixture.componentInstance;

      let luckinsPriceUpdateFailure;
      component.luckinsPriceUpdateFailure$.subscribe((result) => (luckinsPriceUpdateFailure = result));

      fixture.detectChanges();

      expect(luckinsPriceUpdateFailure).toEqual(true);
    });
  });
});
