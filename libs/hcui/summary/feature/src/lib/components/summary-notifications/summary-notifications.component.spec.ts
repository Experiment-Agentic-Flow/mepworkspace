import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationCardComponent } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { NotificationService } from '../../services/notification.service';
import { SummaryNotificationsComponent } from './summary-notifications.component';

describe('SummaryNotificationsComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const notificationServiceStub = {
        notifications$: new Subject<any>().asObservable(),
        priceUpdateNotification$: new Subject<any>().asObservable(),
        missingPriceNotification$: new Subject<any>().asObservable(),
        missingLaborNotification$: new Subject<any>().asObservable(),
      };

      const summaryFacadeStub = {
        applyEstimateLineItemsPricingUpdate() { },
        isPriceUpdateForEstimateLineItemsInProgress$: of(false),
        arePricingUpdateItemsFiltered$: of(false),
        areMissingPriceItemsFiltered$: of(false),
        areMissingLaborItemsFiltered$: of(false),
        filterSummaryPricingUpdateItems() { },
        filterSummaryMissingPriceItems() { },
        filterSummaryMissingLaborItems() { },
      };

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
        ],
        declarations: [SummaryNotificationsComponent, MockComponent(NotificationCardComponent)],
        providers: [
          { provide: NotificationService, useFactory: () => notificationServiceStub },
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeDefined();
  });

  it('should set popup styling via onContentReady()', () => {
    const notificationService = TestBed.inject(NotificationService);
    notificationService.notifications$ = of([
      {
        heading: 'general heading',
        message: 'general message 1',
        type: 'info',
        priority: 1,
        key: 'missingPrice',
      } as SummaryNotificationModel,
    ]);

    const event = <any>{ component: { content() { } } };
    const contentSpy = spyOn(event.component, 'content').and.returnValue({ style: {} });

    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();
    fixture.componentInstance.onContentReady(event);

    expect(contentSpy).toHaveBeenCalled();
  });

  it('should display a title heading', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => <any>'Notifications';
    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();

    const titleHeading = fixture.debugElement.query(By.css('.notifications-heading')).nativeElement as HTMLElement;
    expect(titleHeading.innerText).toEqual('Notifications');
  });

  it('should display a divider between notifications', () => {
    const notificationService = TestBed.inject(NotificationService);
    notificationService.notifications$ = of([
      {
        heading: 'general heading',
        message: 'general message 1',
        type: 'info',
        priority: 1,
        key: 'missingPrice',
      } as SummaryNotificationModel,
      {
        heading: 'general heading',
        message: 'general message 2',
        type: 'warning',
        priority: 2,
        key: 'missingLabor',
      } as SummaryNotificationModel,
    ]);

    const fixture = TestBed.createComponent(SummaryNotificationsComponent);
    fixture.detectChanges();

    const divider = fixture.debugElement.query(By.css('.notifications-divider'));
    expect(divider).toBeTruthy();
  });

  describe('price update notification', () => {
    it('should display the price update notification when BuildingData has a price update', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification).toBeTruthy();
    });

    it('should NOT display the price update notification when there are no price updates', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notifications = fixture.debugElement.queryAll(By.directive(NotificationCardComponent));
      expect(notifications.length).toEqual(0);
    });

    it('should display the price update notification heading', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification.heading).toEqual('Price Update Heading');
    });

    it('should display the price update notification message', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification.message).toEqual('Price Update Message');
    });

    it('should display the price update notification as an information notification', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification.cardType).toEqual('info');
    });

    it('should display the price update notification as the top most notification', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notifications = fixture.debugElement
        .queryAll(By.directive(NotificationCardComponent))
        .map((e) => e.componentInstance as NotificationCardComponent);
      expect(notifications[0].cardType).toEqual('info'); // price update = 'info', price missing = 'warning'
    });
  });

  describe('pricing update', () => {
    it('should display the price update notification when BuildingData has a price update', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification).toBeTruthy();
    });

    it('should invoke applyEstimateLineItemsPricingUpdate when use click on Update prices', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      spyOn(summaryFacade, 'applyEstimateLineItemsPricingUpdate');

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      fixture.componentInstance.onUpdateAll();
      expect(summaryFacade.applyEstimateLineItemsPricingUpdate).toHaveBeenCalled();
    });
  });

  describe('price missing notification (labor & price)', () => {
    it('should display the notification heading', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Missing Heading',
          message: 'Price Missing Message',
          type: 'warning',
          priority: 2,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification.heading).toEqual('Price Missing Heading');
    });

    it('should display the notification message that includes the count of items', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Missing Heading',
          message: 'Price Missing Message',
          type: 'warning',
          priority: 2,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification.message).toEqual('Price Missing Message');
    });

    it('should display the notification as a warning notification', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Missing Heading',
          message: 'Price Missing Message',
          type: 'warning',
          priority: 2,
          key: 'pricingUpdate',
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationCardComponent))
        .componentInstance as NotificationCardComponent;
      expect(notification.cardType).toEqual('warning');
    });

    it('should NOT display the notification when there are no prices missing', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notifications = fixture.debugElement.queryAll(By.directive(NotificationCardComponent));
      expect(notifications.length).toEqual(0);
    });
  });

  describe('View Button Menu', () => {
    it('should build pricing update view menu correctly when filtering pricing update items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(true);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.pricingUpdateViewMenuItems[0].text).toContain('showAllRows');
    });

    it('should build pricing update view menu correctly when NOT filtering pricing update items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.arePricingUpdateItemsFiltered$ = of(false);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.pricingUpdateViewMenuItems[0].text).toContain('showOnlyRowsWithThisNotification');
    });

    it('should build missing prices view menu correctly when filtering missing price items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingPriceItemsFiltered$ = of(true);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.missingPriceViewMenuItems[0].text).toContain('showAllRows');
    });

    it('should build missing prices view menu correctly when NOT filtering missing price items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingPriceItemsFiltered$ = of(false);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.missingPriceViewMenuItems[0].text).toContain('showOnlyRowsWithThisNotification');
    });

    it('should build missing labor view menu correctly when filtering missing labor items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingLaborItemsFiltered$ = of(true);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.missingLaborViewMenuItems[0].text).toContain('showAllRows');
    });

    it('should build missing labor view menu correctly when NOT filtering missing labor items', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.areMissingLaborItemsFiltered$ = of(false);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.missingLaborViewMenuItems[0].text).toContain('showOnlyRowsWithThisNotification');
    });

    it('should apply or clear the pricing update items filter when the pricing update view menu item is clicked', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const filterSummaryPricingUpdateItemsSpy = spyOn(summaryFacade, 'filterSummaryPricingUpdateItems');

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.arePricingUpdateItemsFiltered = false;
      component.onPricingUpdateViewMenuItemClick(0);
      expect(filterSummaryPricingUpdateItemsSpy).toHaveBeenCalledWith(true);

      component.arePricingUpdateItemsFiltered = true;
      component.onPricingUpdateViewMenuItemClick(0);
      expect(filterSummaryPricingUpdateItemsSpy).toHaveBeenCalledWith(false);
    });

    it('should apply or clear the missing price items filter when the missing prices view menu item is clicked', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const filterSummaryMissingPriceItemsSpy = spyOn(summaryFacade, 'filterSummaryMissingPriceItems');

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.areMissingPriceItemsFiltered = false;
      component.onMissingPriceViewMenuItemClick(0);
      expect(filterSummaryMissingPriceItemsSpy).toHaveBeenCalledWith(true);

      component.areMissingPriceItemsFiltered = true;
      component.onMissingPriceViewMenuItemClick(0);
      expect(filterSummaryMissingPriceItemsSpy).toHaveBeenCalledWith(false);
    });

    it('should apply or clear the missing labor items filter when the missing labor view menu item is clicked', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const filterSummaryMissingLaborItemsSpy = spyOn(summaryFacade, 'filterSummaryMissingLaborItems');

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.areMissingLaborItemsFiltered = false;
      component.onMissingLaborViewMenuItemClick(0);
      expect(filterSummaryMissingLaborItemsSpy).toHaveBeenCalledWith(true);

      component.areMissingLaborItemsFiltered = true;
      component.onMissingLaborViewMenuItemClick(0);
      expect(filterSummaryMissingLaborItemsSpy).toHaveBeenCalledWith(false);
    });
  });
});
