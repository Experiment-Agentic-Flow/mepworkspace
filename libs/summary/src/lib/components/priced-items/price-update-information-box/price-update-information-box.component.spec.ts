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
        { provide: StateService, useValue: {  } }
      ]
    })
    .compileComponents();
  }));

  describe('template', () => {
    it('should display the price update notification box only when pricing update has occured', () => {
      const stateService = TestBed.get(StateService);
      stateService.datePriceUpdateAvailable$ = new BehaviorSubject(undefined);

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();
      
      let infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeFalsy();

      stateService.datePriceUpdateAvailable$.next(new Date());
      fixture.detectChanges();

      infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should emit an update prices event when the update prices action was clicked', ()=> {
      const stateService: StateService = TestBed.get(StateService);

      stateService.datePriceUpdateAvailable$ = of(new Date());
      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();

      fixture.componentInstance.updatePrices.emit = jasmine.createSpy('emit');

      const priceUpdateButton = fixture.debugElement.nativeElement.querySelector("[data-test='update-prices']");
      priceUpdateButton.click();

      expect(fixture.componentInstance.updatePrices.emit).toHaveBeenCalled();

    });

    it('should display the update date in the correct format', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.datePriceUpdateAvailable$ = of(new Date('2019-10-05'));

      const fixture = TestBed.createComponent(PriceUpdateInformationBoxComponent);
      fixture.detectChanges();
     
      const updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('Oct 05 2019');
    });
  });
});