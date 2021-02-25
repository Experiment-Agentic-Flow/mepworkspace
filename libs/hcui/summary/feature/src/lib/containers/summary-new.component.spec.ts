import { async, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType, MepEstimateFooterComponent, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';
import { SummaryToolbarComponent } from '../components/summary-toolbar/summary-toolbar.component';
import { PriceUpdateService } from '../services/price-update.service';
import { SummaryNewComponent } from './summary-new.component';

describe('SummaryNewComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const summaryFacadeStub = {
        loadSummaryNotifications() {},
        loadEstimateLineItemsForPriceUpdate() {},
        updatedPriceEstimateLineItems() {},
      };
      const stateServiceStub = {
        contentViewType$: EMPTY,
        selectedEstimateId$: EMPTY,
      };
      const priceUpdateServiceStub = {
        checkForPriceUpdate() {},
      };
      TestBed.configureTestingModule({
        declarations: [
          SummaryNewComponent,
          MockComponent(SummaryGridComponent),
          MockComponent(SummaryToolbarComponent),
          MockComponent(SummaryHeaderComponent),
          MockComponent(MepEstimateFooterComponent),
        ],
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: PriceUpdateService, useFactory: () => priceUpdateServiceStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });

  it('should display the summary toolbar component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const toolbar = fixture.debugElement.query(By.directive(SummaryToolbarComponent));
    expect(toolbar).toBeTruthy();
  });

  it('should display the estimate footer component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const toolbar = fixture.debugElement.query(By.directive(MepEstimateFooterComponent));
    expect(toolbar).toBeTruthy();
  });

  it('should display the summary header component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const header = fixture.debugElement.query(By.directive(SummaryHeaderComponent));
    expect(header).toBeTruthy();
  });

  describe('notifications', () => {
    it('should load summary notifications on load', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      expect(loadNotificationsSpy).toHaveBeenCalled();
    });

    it('should reload notifications when the net price value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChange.emit('netPrice');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should reload notifications when the labor value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChange.emit('labor');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should NOT reload notifications for properties that have no impact on notifications', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChange.emit('priceTotal');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(1); // has been called once during load.
    });
  });

  describe('Download BOM', () => {
    it('should trigger downloadBom when onExportBomEvent() is fired', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      spyOn(mepGrid, 'downloadBom');

      const component = fixture.componentInstance;

      component.onDownloadBom();
      expect(mepGrid.downloadBom).toHaveBeenCalled();
    });

    it('should show Download BOM when onRecordsCountChanged() is fired', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.onRecordsCountChanged(<any>{});
      expect(component.header.disableDownloadBomButton).toBeFalsy();
    });

    it('should hide Download BOM when onRecordsCountChanged() is fired', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.onRecordsCountChanged(null);
      expect(component.header.disableDownloadBomButton).toBeTruthy();
    });
  });

  describe('price update notifications', () => {
    it('should check price update for UK Luckins Estimate Line Items', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.UK);
      stateService.selectedEstimateId$ = of('EstimateId-1');
      const priceUpdateService = TestBed.inject(PriceUpdateService);
      spyOn(priceUpdateService, 'checkForPriceUpdate');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledWith('EstimateId-1', [Catalog.Luckins]);
    });

    it('should load luckins igh catalog estimate line items for price update', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentViewType$ = of(ContentViewType.Swiss);
      stateService.selectedEstimateId$ = of('EstimateId-1');
      const priceUpdateService = TestBed.inject(PriceUpdateService);
      spyOn(priceUpdateService, 'checkForPriceUpdate');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledWith('EstimateId-1', [Catalog.LuckinsIGH]);
    });
  });
});
