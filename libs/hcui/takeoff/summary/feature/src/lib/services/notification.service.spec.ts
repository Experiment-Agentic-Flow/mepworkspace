import { TestBed } from '@angular/core/testing';
import { SummaryFacade } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { NotificationService } from './notification.service';

describe('Notification Service', () => {
  jest.resetAllMocks();
  beforeEach(async () => {
    const translocoServceStub = {
      translate() {},
    };

    const summaryFacadeStub = {
      summaryNotifications$: EMPTY,
      summaryNotificationLoaded$: EMPTY,
      priceUpdateEstimateLineItems$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: TranslocoService, useFactory: () => translocoServceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
      ],
    });
  });

  it('should create', () => {
    const fixture = TestBed.inject(NotificationService);
    expect(fixture).toBeTruthy();
  });

  describe('Summary Notications', () => {
    it('should not show notications there is no missing labor/price', (done) => {
      const summaryFacade = TestBed.inject(SummaryFacade);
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
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'newSummary.notifications.missingLaborHeading':
            return 'labor missing heading';
          case 'newSummary.notifications.missingLaborMessage':
            return 'labor missing message';
          default:
            return key;
        }
      });

      const summaryFacade = TestBed.inject(SummaryFacade);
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
            key: 'missingLabor',
          },
        ]);
        done();
      });
    });

    it('should show price missing notifications', (done) => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'newSummary.notifications.missingPriceHeading':
            return 'price missing heading';
          case 'newSummary.notifications.missingPriceMessage':
            return 'price missing message';
          default:
            return key;
        }
      });

      const summaryFacade = TestBed.inject(SummaryFacade);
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
            key: 'missingPrice',
          },
        ]);
        done();
      });
    });

    it('should ONLY emit once notifications have been loaded', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadedSubject = new BehaviorSubject(false);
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
      summaryFacade.priceUpdateEstimateLineItems$ = of([
        {
          itemId: '1',
          sizeString: '1',
          catalog: 'luckins',
          labor: 10,
          unitPrice: 20,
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
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        switch (key) {
          case 'newSummary.notifications.pricingUpdateHeading':
            return 'price update heading';
          case 'newSummary.notifications.pricingUpdateMessage':
            return 'price update message';
          case 'newSummary.notifications.missingLaborHeading':
            return 'labor missing heading';
          case 'newSummary.notifications.missingLaborMessage':
            return 'labor missing message';
          case 'newSummary.notifications.missingPriceHeading':
            return 'price missing heading';
          case 'newSummary.notifications.missingPriceMessage':
            return 'price missing message';
          default:
            return key;
        }
      });

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateEstimateLineItems$ = of([
        {
          itemId: '1',
          catalog: 'luckins',
          sizeString: '1',
          unitPrice: 10,
          labor: 20,
        },
        {
          itemId: '2',
          catalog: 'luckins',
          sizeString: '2',
          unitPrice: 20,
          labor: 30,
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
            key: 'pricingUpdate',
          },
          {
            heading: 'price missing heading',
            message: '3 price missing message',
            type: 'warning',
            priority: 2,
            key: 'missingPrice',
          },
          {
            heading: 'labor missing heading',
            message: '2 labor missing message',
            type: 'warning',
            priority: 2,
            key: 'missingLabor',
          },
        ]);
        done();
      });
    });
  });
});
