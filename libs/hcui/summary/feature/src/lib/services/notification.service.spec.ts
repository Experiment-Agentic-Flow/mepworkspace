import { TestBed, waitForAsync } from '@angular/core/testing';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { NotificationService } from './notification.service';
import { BehaviorSubject, EMPTY, of } from 'rxjs';

describe('Notification Service', () => {
  beforeEach(
    waitForAsync(() => {
      const translocoServceStub = {
        translate() {},
      };

      const summaryFacadeStub = {
        summaryNotifications$: EMPTY,
        summaryNotificationLoaded$: EMPTY,
        priceUpdateEstimateLineItemsLoaded$: EMPTY,
        priceUpdateEstimateLineItems$: EMPTY,
      };

      TestBed.configureTestingModule({
        providers: [
          NotificationService,
          { provide: TranslocoService, useFactory: () => translocoServceStub },
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        ],
      });
    })
  );

  it('should create', () => {
    const fixture = TestBed.inject(NotificationService);
    expect(fixture).toBeTruthy();
  });

  describe('Summary Notications', () => {
    it('should not show notications there is no missing labor/price', (done) => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);
      summaryFacade.summaryNotificationLoaded$ = of(true);
      summaryFacade.summaryNotifications$ = of(<any>{});

      const fixture = TestBed.inject(NotificationService);
      fixture.notifications$.subscribe((notifications) => {
        expect(notifications.length).toEqual(0);
        done();
      });
    });

    it('should show labor missing notifications', (done) => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.notifications.missingLaborHeading').and.returnValue('labor missing heading');
      translateSpy.withArgs('newSummary.notifications.missingLaborMessage').and.returnValue('labor missing message');

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);
      summaryFacade.summaryNotificationLoaded$ = of(true);
      summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 2,
        missingNetPriceCount: 0,
      });

      const fixture = TestBed.inject(NotificationService);
      fixture.notifications$.subscribe((notifications) => {
        expect(notifications).toEqual([
          {
            heading: 'labor missing heading',
            message: '2 labor missing message',
            type: 'warning',
            priority: 2,
            isPricingUpdate: false
          },
        ]);
        done();
      });
    });

    it('should show price missing notifications', (done) => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.notifications.missingPriceHeading').and.returnValue('price missing heading');
      translateSpy.withArgs('newSummary.notifications.missingPriceMessage').and.returnValue('price missing message');

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);
      summaryFacade.summaryNotificationLoaded$ = of(true);
      summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 0,
        missingNetPriceCount: 3,
      });

      const fixture = TestBed.inject(NotificationService);
      fixture.notifications$.subscribe((notifications) => {
        expect(notifications).toEqual([
          {
            heading: 'price missing heading',
            message: '3 price missing message',
            type: 'warning',
            priority: 2,
            isPricingUpdate: false
          },
        ]);
        done();
      });
    });

    it('should ONLY emit once notifications have been loaded', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadedSubject = new BehaviorSubject(false);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([]);
      summaryFacade.summaryNotificationLoaded$ = loadedSubject.asObservable();
      summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 1,
        missingNetPriceCount: 1,
      });
      const fixture = TestBed.inject(NotificationService);

      const emits = [];
      fixture.notifications$.subscribe((notification) => {
        emits.push(notification);
      });

      loadedSubject.next(true);
      expect(emits.length).toEqual(1);
    });

    it('should ONLY emit once updated price of estimate line items have been loaded', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadedSubject = new BehaviorSubject(false);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([
        {
          itemId: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
        },
      ]);
      summaryFacade.summaryNotificationLoaded$ = of(true);
      summaryFacade.summaryNotifications$ = of(<any>{});

      const fixture = TestBed.inject(NotificationService);
      const emits = [];
      fixture.notifications$.subscribe((notification) => {
        emits.push(notification);
      });

      loadedSubject.next(true);
      expect(emits.length).toEqual(1);
    });

    it('should sort notifications based on priority', (done) => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('newSummary.notifications.pricingUpdateHeading').and.returnValue('price update heading');
      translateSpy.withArgs('newSummary.notifications.pricingUpdateMessage').and.returnValue('price update message');
      translateSpy.withArgs('newSummary.notifications.missingLaborHeading').and.returnValue('labor missing heading');
      translateSpy.withArgs('newSummary.notifications.missingLaborMessage').and.returnValue('labor missing message');
      translateSpy.withArgs('newSummary.notifications.missingPriceHeading').and.returnValue('price missing heading');
      translateSpy.withArgs('newSummary.notifications.missingPriceMessage').and.returnValue('price missing message');

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItemsLoaded$ = of(true);
      summaryFacade.priceUpdateEstimateLineItems$ = of([
        {
          itemId: '1',
          catalog: 'luckins',
          unitPrice: 10,
          labor: 20,
          priceLaborUnitDisplayValue: '1',
          priceLaborUnit: 1,
        },
        {
          itemId: '2',
          catalog: 'luckins',
          unitPrice: 20,
          labor: 30,
          priceLaborUnitDisplayValue: '2',
          priceLaborUnit: 2,
        },
      ]);
      summaryFacade.summaryNotificationLoaded$ = of(true);
      summaryFacade.summaryNotifications$ = of(<any>{
        missingLaborCount: 2,
        missingNetPriceCount: 3,
      });

      const fixture = TestBed.inject(NotificationService);
      fixture.notifications$.subscribe((notifications) => {
        expect(notifications).toEqual([
          {
            heading: 'price update heading',
            message: '2 price update message',
            type: 'info',
            priority: 1,
            isPricingUpdate: true
          },
          {
            heading: 'price missing heading',
            message: '3 price missing message',
            type: 'warning',
            priority: 2,
            isPricingUpdate: false
          },
          {
            heading: 'labor missing heading',
            message: '2 labor missing message',
            type: 'warning',
            priority: 2,
            isPricingUpdate: false
          },
        ]);
        done();
      });
    });
  });
});
