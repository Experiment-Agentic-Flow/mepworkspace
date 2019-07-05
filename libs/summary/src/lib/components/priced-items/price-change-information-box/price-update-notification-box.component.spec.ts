import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SummaryFacade } from '../../../+state/summary.facade';
import { of, BehaviorSubject } from 'rxjs';
import { PriceUpdateNotificationBoxComponent } from './price-update-notification-box.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { By } from '@angular/platform-browser';

// tslint:disable-next-line: component-selector
@Component({ selector: 'trimble-info-box', template: '<ng-content></ng-content>' })
  class InfoBoxTestDoubleComponent { 
    @Input() boxType: 'info' | 'warning' = 'info';
    @Input() headerText;
    @Input() visible;
    @Input() actionText;
    @Output() actionClicked = new EventEmitter<any>();
  }

describe('PriceUpdateNotificationBoxComponent', () => {
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [ PriceUpdateNotificationBoxComponent, InfoBoxTestDoubleComponent ],
      providers: [
        { provide: SummaryFacade, useValue: {  } }
      ]
    })
    .compileComponents();
  }));

  describe('template', () => {
    it('should display the price update notification box only when pricing update has occured', () => {
      const summaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdate$ = new BehaviorSubject(undefined);

      const fixture = TestBed.createComponent(PriceUpdateNotificationBoxComponent);
      fixture.detectChanges();
      
      let infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeFalsy();

      summaryFacade.priceUpdate$.next({});
      fixture.detectChanges();

      infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      expect(infoBoxStub.visible).toBeTruthy();
    });

    it('should emit an update prices event when the update prices action was clicked', ()=> {
      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdate$ = of(<any>{});

      const fixture = TestBed.createComponent(PriceUpdateNotificationBoxComponent);
      fixture.detectChanges();

      const emits = [];
      fixture.componentInstance.updatePrices.subscribe(() => emits.push('emitted'));
      
      const infoBoxStub = fixture.debugElement
                .queryAll(By.directive(InfoBoxTestDoubleComponent))
                .map(e => e.injector.get(InfoBoxTestDoubleComponent))[0];
      infoBoxStub.actionClicked.emit();
      expect(emits.length).toBe(1);

    });

    it('should display the update date in the correct format', ()=> {
      const summaryFacade: SummaryFacade = TestBed.get(SummaryFacade);
      summaryFacade.priceUpdate$ = of(<any>{ updateDate: '2019-10-05'});

      const fixture = TestBed.createComponent(PriceUpdateNotificationBoxComponent);
      fixture.detectChanges();
     
      const updateDate = fixture.debugElement.nativeElement.querySelector("[data-test='price-update-date']");
      expect(updateDate.innerHTML).toContain('Oct 05 2019');
    });
  });
});