import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { StateService, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, Observable, of } from 'rxjs';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryComponent } from './summary.component';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { test } from 'node:test';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('SummaryComponent', () => {
  const stateServiceStub = MockService(StateService, {
    selectedEstimate$: EMPTY,
    featureDevBreadcrumbs$: EMPTY,
    closeContactsPanel() {},
  });

  const summaryFacadeStub = MockService(SummaryFacade,{
    loadSummaryNotifications() {},
  });

  const dialogServiceStub: MepDialogService = <any>{
    deleteConfirmation() {},
    quitCreatingConfirmation() {},
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryComponent, MockComponent(SummaryGridComponent)],
      providers: [
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
      ],
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule],
    }).compileComponents();
  }));

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });

  describe('Quote Changes Deactivate Guard', () => {
    describe('canDeactivate', () => {
      it('should return true if cannotDeactivate flag is false', fakeAsync(() => {
        const fixture = TestBed.createComponent(SummaryComponent);
        const component = fixture.componentInstance;
        component.onQuoteContactFormChanged(false);
        fixture.detectChanges();
  
        const result = component.canDeactivate();
  
        expect(result).toEqual(true);
      }));
  
      it('should return true if cannotDeactivate flag is true and discard changes confirmation button is pressed', fakeAsync(() => {
        const fixture = TestBed.createComponent(SummaryComponent);
        const dialogService = TestBed.inject(MepDialogService);
        const component = fixture.componentInstance;
  
        component.onQuoteContactFormChanged(true);
        fixture.detectChanges();
  
        const confirmSpy = spyOn(dialogService, 'quitCreatingConfirmation').and.returnValue({
          afterClosed$: of(true),
        });
  
        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);
  
        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeTruthy();
        });
      }));
  
      it('should return false if cannotDeactivate flag is true and cancel changes confirmation button is pressed', fakeAsync(() => {
        const fixture = TestBed.createComponent(SummaryComponent);
        const dialogService = TestBed.inject(MepDialogService);
        const component = fixture.componentInstance;
        component.onQuoteContactFormChanged(true);
        fixture.detectChanges();
  
        const confirmSpy = spyOn(dialogService, 'quitCreatingConfirmation').and.returnValue({
          afterClosed$: of(false),
        });
  
        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);
  
        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeFalsy();
        });
      }));
    });
  }); 

  describe('breadcrumbs', () => {
    it('summary-container should not have hasBreadcrumbs class if featureDevBreadcrumbs is false', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureDevBreadcrumbs$ = of(false);

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('.hasBreadcrumbs'));

      expect(container).toBeNull();
    });

    it('summary-container should have hasBreadcrumbs class if featureDevBreadcrumbs is true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureDevBreadcrumbs$ = of(true);

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('.hasBreadcrumbs')).nativeElement as HTMLDivElement;

      expect(container).toBeDefined();
    });
  });

  describe('notifications', () => {
    it('should load summary notifications on load', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(1);
    });

    const lineItemsProps = ['netPrice','labor', 'discountMultiplier'] as Array<keyof EstimateLineItem>;
    lineItemsProps.forEach(lineItemProp => {
      it(`should reload notifications when the ${lineItemProp} value changes from or to 0`, () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const fixture = TestBed.createComponent(SummaryComponent);
        fixture.detectChanges();

        const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');
  
        const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
          .componentInstance as SummaryGridComponent;
        mockSummaryGrid.emptyValueChanged.emit(lineItemProp);
  
        expect(loadNotificationsSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should NOT reload notifications for properties that have no impact on notifications', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('priceTotal');

      expect(loadNotificationsSpy).not.toHaveBeenCalled();
    });
  });
});
