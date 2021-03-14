import { async, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NotificationBoxComponent } from '@hcworkspace/hcui/shared/ui';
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
        notifications$: new Subject().asObservable(),
        priceUpdateNotification$: new Subject().asObservable(),
        missingPriceNotification$: new Subject().asObservable(),
        missingLaborNotification$: new Subject().asObservable(),
      };

      const summaryFacadeStub = {
        applyEstimateLineItemsPricingUpdate() {},
        isPriceUpdateForEstimateLineItemsInProgress$: of(false),
      };

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [SummaryNotificationsComponent, MockComponent(NotificationBoxComponent)],
        providers: [
          { provide: NotificationService, useFactory: () => notificationServiceStub },
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        ],
      }).compileComponents();
    })
  );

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
        isPricingUpdate: false,
      } as SummaryNotificationModel,
      {
        heading: 'general heading',
        message: 'general message 2',
        type: 'warning',
        priority: 2,
        isPricingUpdate: false,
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
      expect(notification).toBeTruthy();
    });

    it('should NOT display the price update notification when there are no price updates', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent));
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
      expect(notification.boxType).toEqual('info');
    });

    it('should display the price update notification as the top most notification', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);
      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notifications = fixture.debugElement
        .queryAll(By.directive(NotificationBoxComponent))
        .map((e) => e.componentInstance as NotificationBoxComponent);
      expect(notifications[0].boxType).toEqual('info'); // price update = 'info', price missing = 'warning'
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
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
          isPricingUpdate: true,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notification = fixture.debugElement.query(By.directive(NotificationBoxComponent))
        .componentInstance as NotificationBoxComponent;
      expect(notification.boxType).toEqual('warning');
    });

    it('should NOT display the notification when there are no prices missing', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([]);

      const fixture = TestBed.createComponent(SummaryNotificationsComponent);
      fixture.detectChanges();

      const notifications = fixture.debugElement.queryAll(By.directive(NotificationBoxComponent));
      expect(notifications.length).toEqual(0);
    });
  });
});
