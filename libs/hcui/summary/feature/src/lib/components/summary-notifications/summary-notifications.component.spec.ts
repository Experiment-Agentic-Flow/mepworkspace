import { async, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationBoxComponent } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of, ReplaySubject, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SummaryNotificationsComponent } from './summary-notifications.component';

describe('SummaryNotificationsComponent', () => {
  beforeEach(async(() => {
    const translocoServceStub = {
      translate() { },
      config: {
        reRenderOnLangChange: false
      },
    };

    const summaryFacadeStub = {
      pricedItems$: new Subject().asObservable()
    }
    const stateServiceStub = {
      isPriceUpdateAvailable$:  new Subject().asObservable(),
      isLuckinsPriceUpdateAvailable$:  new Subject().asObservable()
    }

    TestBed.configureTestingModule({
      imports: [],
      declarations: [SummaryNotificationsComponent, MockComponent(NotificationBoxComponent)],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServceStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeDefined();
  });

  it('should display a title heading', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Notifications';
    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();

    const titleHeading = fixture.debugElement.query(By.css('.notifications-heading')).nativeElement as HTMLElement
    expect(titleHeading.innerText).toEqual('Notifications');
  });

  it('should display a divider between notifications', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isPriceUpdateAvailable$ = of(true);
    stateService.isLuckinsPriceUpdateAvailable$ = of(false);

    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = of(<any>[{ netPrice: 0, fittingId: 1, size: 'A' }]);

    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();

    const divider = fixture.debugElement.query(By.css('.notifications-divider'));
    expect(divider).toBeTruthy();
  });

  describe('price update notification', () => {
    it('should display the price update notification when BuildingData has a price update', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification).toBeTruthy();
    });

    it('should display the price update notification when LuckinsData has a price update', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(true);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification).toBeTruthy();
    });

    it('should NOT display the price update notification when there are no price updates', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent));
      expect(notifications.length).toEqual(0);
    });

    it('should display the price update notification heading', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'Price Update Heading';
      }
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.heading).toEqual('Price Update Heading');
    });

    it('should display the price update notification message', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Price Update Message';
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.message).toEqual('Price Update Message');
    });

    it('should display the price update notification as an information notification', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.boxType).toEqual('info');
    });

    it('should display the price update notification as the top most notification', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(true);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[{ netPrice: 0, fittingId: 1, size: 'A' }]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent)).map(e => e.componentInstance as NotificationBoxComponent);
      expect(notifications[0].boxType).toEqual('info'); // price update = 'info', price missing = 'warning'
    });
  });

  describe('price missing notification', () => {
    it('should display the notification heading', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 0, laborHours: 1, fittingId: 1, size: '' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Price Missing Heading';

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.heading).toEqual('Price Missing Heading');
    });

    it('should display the notification message that includes the count of items', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 0, laborHours: 1, fittingId: '1', size: '' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Price Missing Message';

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.message).toEqual('1 Price Missing Message');
    });

    it('should update the count of items when the missing count changes', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 0, laborHours: 1, fittingId: '1', size: '' }
      ]);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();
      
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Price Missing Message';
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      // Act
      pricedItemsSubject.next(<any>[
        { netPrice: 0, laborHours: 0, fittingId: '1', size: '' },
        { netPrice: 0, laborHours: 0, fittingId: '2', size: '' }
      ])

      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.message).toEqual('2 Price Missing Message');
    });

    it('should NOT count items that are the same based on fittingId and Size more than once', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 0, laborHours: 1, fittingId: '1', size: 'A' },
        { netPrice: 0, laborHours: 1, fittingId: '1', size: 'A' },
        { netPrice: 0, laborHours: 1, fittingId: '2', size: 'A' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Price Missing Message';

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent)).map(e => e.componentInstance as NotificationBoxComponent);
      expect(notifications.length).toEqual(1);
      expect(notifications[0].message).toEqual('2 Price Missing Message');
    });

    it('should display the notification as a warning notification', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 0, laborHours: 1, fittingId: 1, size: '' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.boxType).toEqual('warning');
    });

    it('should NOT display the notification when there are no prices missing', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 1, fittingId: 1, size: '' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent));
      expect(notifications.length).toEqual(0);
    });
  });

  describe('labor hours missing notification', () => {
    it('should display the notification heading', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 0, fittingId: '1', size: '' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Labor Missing Heading';
      
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.heading).toEqual('Labor Missing Heading');
    });

    it('should display the notification message that includes the count of items', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 0, fittingId: '1', size: '' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();
      
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Labor Missing Message';
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.message).toEqual('1 Labor Missing Message');
    });

    it('should update the count of items when the missing count changes', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 0, fittingId: '1', size: '' }
      ]);

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();
      
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Labor Missing Message';
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
      
      // Act
      pricedItemsSubject.next(<any>[
        { netPrice: 1, laborHours: 0, fittingId: '1', size: '' },
        { netPrice: 1, laborHours: 0, fittingId: '2', size: '' }
      ])
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.message).toEqual('2 Labor Missing Message');
    });

    it('should NOT count items that are the same based on fittingId and Size more than once', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 0, fittingId: '1', size: 'A' },
        { netPrice: 1, laborHours: 0, fittingId: '1', size: 'A' },
        { netPrice: 1, laborHours: 0, fittingId: '2', size: 'A' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => <any>'Labor Missing Message';
      
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent)).map(e => e.componentInstance);
      expect(notifications.length).toEqual(1);
      expect(notifications[0].message).toEqual('2 Labor Missing Message');
    });

    it('should display the notification as a warning notification', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 0, fittingId: 1, size: 'A' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();
      
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent)).componentInstance as NotificationBoxComponent;
      expect(notification.boxType).toEqual('warning');
    });

    it('should NOT display the notification when there is no labor missing', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isPriceUpdateAvailable$ = of(false);
      stateService.isLuckinsPriceUpdateAvailable$ = of(false);

      const pricedItemsSubject = new BehaviorSubject(<any>[
        { netPrice: 1, laborHours: 1, fittingId: 1, size: 'A' }
      ]);
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = pricedItemsSubject.asObservable();

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();
  
      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent));
      expect(notifications.length).toEqual(0);
    });
  });
  
});
