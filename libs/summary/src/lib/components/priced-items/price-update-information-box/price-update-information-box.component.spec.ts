import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SummaryFacade } from '../../../+state/summary.facade';
import { of, BehaviorSubject } from 'rxjs';
import { PriceUpdateInformationBoxComponent } from './price-update-information-box.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DxButtonComponent } from 'devextreme-angular';
import { StateService } from '../../../application-services/state.service';

// tslint:disable-next-line: component-selector
@Component({ selector: 'trimble-info-box', template: '<ng-content></ng-content>' })
  class InfoBoxTestDoubleComponent { 
    @Input() boxType: 'info' | 'warning' = 'info';
    @Input() headerText;
    @Input() visible;
    @Input() actionText;
    @Output() actionClicked = new EventEmitter<any>();
  }

describe('PriceUpdateInformationBoxComponent', () => {
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule],
      declarations: [ PriceUpdateInformationBoxComponent, InfoBoxTestDoubleComponent ],
      providers: [
        { provide: StateService, useFactory: () => ({}) },
        { provide: SummaryFacade, useFactory: () => ({ }) }
      ]
    })
    .compileComponents();
  }));

  describe('template', () => {
    it('should display the price update notification box only when pricing update has occured', () => {
      const stateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = new BehaviorSubject(false);

      const summaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.summary$ = of({ hasPriceUpdateBeenApplied: false  });

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();
      
      let infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeFalsy();

      stateService.isPriceUpdateAvailable$.next(true);
      fixture.detectChanges();

      infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should emit an update prices event when the update prices action was clicked', ()=> {
      const stateService: StateService = TestBed.get(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.summary$ = of({ hasPriceUpdateBeenApplied: false });

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      fixture.componentInstance.updatePricesClicked.emit = jasmine.createSpy('emit');

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();

      expect(fixture.componentInstance.updatePricesClicked.emit).toHaveBeenCalled();

    });

    it('should display the update date in the correct format', () => {

      const stateService: StateService = TestBed.get(StateService);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.summary$ = of({ hasPriceUpdateBeenApplied: false });

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();
     
      const updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('Oct 05 2019');
    });

    it('should display the update date when price update is available and prices have not yet been updated', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.summary$ = new BehaviorSubject({ hasPriceUpdateBeenApplied: false });

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();
     
      let updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('Oct 05 2019');

      summaryFacade.summary$.next({ hasPriceUpdateBeenApplied: true });
      fixture.detectChanges();
      updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");

      expect(updateDate).toBeFalsy();
    });

    it('should display a message that the prices are up to date when the prices have been updated', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05 GMT-0600'));

      const summaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.summary$ = of({ hasPriceUpdateBeenApplied: true });

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();
     
      const updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-up-to-date']");
      expect(updateDate).toBeTruthy();
    });
  });
});