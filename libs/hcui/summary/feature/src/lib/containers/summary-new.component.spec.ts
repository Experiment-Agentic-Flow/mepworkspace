import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryToolbarComponent } from '../components/summary-toolbar/summary-toolbar.component';
import { PriceUpdateService } from '../services/price-update.service';
import { SummaryNewComponent } from './summary-new.component';

describe('SummaryNewComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        contentViewType$: EMPTY,
        selectedEstimateId$: EMPTY,
        selectedCustomer$: EMPTY,
        isSupplierPricingEnabled$: EMPTY,
        isPublishItemsForDistributorPricingFailure$: EMPTY,
        isPublishItemsForDistributorPricingSuccess$: EMPTY,
        publishItemsForDistributorPricing: () => {},
      });

      const summaryFacadeStub = {
        loadSummaryNotifications() {},
      };

      const priceUpdateServiceStub = {
        checkForPriceUpdate() {},
      };
      const translocoServiceStub = {
        translate() {},
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };
      TestBed.configureTestingModule({
        declarations: [
          SummaryNewComponent,
          MockComponent(SummaryGridComponent),
          MockComponent(SummaryToolbarComponent),
        ],
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: PriceUpdateService, useFactory: () => priceUpdateServiceStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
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

  // it('should display the summary toolbar component', () => {
  //   const fixture = TestBed.createComponent(SummaryNewComponent);
  //   fixture.detectChanges();

  //   const toolbar = fixture.debugElement.query(By.directive(SummaryToolbarComponent));
  //   expect(toolbar).toBeTruthy();
  // });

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
      mockSummaryGrid.emptyValueChanged.emit('netPrice');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should reload notifications when the labor value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('labor');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should reload notifications when the discount multiplier value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('discountMultiplier');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should NOT reload notifications for properties that have no impact on notifications', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('priceTotal');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(1); // has been called once during load.
    });
  });

  describe('onQuoteContactFormChanged', () => {
    it('should emit deactivate changed event while quote contact form changed', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.canDeactivateChanged, 'emit');

      const summaryGrid = fixture.debugElement
        .query(By.directive(SummaryGridComponent))
        .injector.get(SummaryGridComponent);
      summaryGrid.quoteContactFormChanged.emit({});

      expect(fixture.componentInstance.canDeactivateChanged.emit).toHaveBeenCalledWith({});
    });
  });

  describe('Check for price update', () => {
    const contentViewTypeSubject = new Subject<ContentViewType>();
    let fixture: ComponentFixture<SummaryNewComponent>;
    let priceUpdateService: PriceUpdateService;

    beforeEach(() => {
      priceUpdateService = TestBed.inject(PriceUpdateService);
      spyOn(priceUpdateService, 'checkForPriceUpdate');
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = new BehaviorSubject('estimate-id-1').asObservable();
      stateService.contentViewType$ = contentViewTypeSubject.asObservable();
      fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
    });

    it('should check price update for UK region', () => {
      contentViewTypeSubject.next(ContentViewType.UK);

      expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledWith('estimate-id-1', [Catalog.Luckins]);
    });

    it('should check price update for Swiss region', () => {
      contentViewTypeSubject.next(ContentViewType.Swiss);

      expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledWith('estimate-id-1', [Catalog.LuckinsIGH]);
    });

    it('should stop content view type stream', () => {
      contentViewTypeSubject.next(ContentViewType.UK);
      fixture.destroy();
      contentViewTypeSubject.next(ContentViewType.Swiss);

      expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledTimes(1);
    });
  });
});
