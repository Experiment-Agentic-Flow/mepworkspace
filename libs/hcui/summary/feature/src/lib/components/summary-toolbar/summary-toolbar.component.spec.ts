import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxoPositionTestDoubleComponent,
  DxPopupTestDoubleComponent,
} from '@hcworkspace/devextreme-test-doubles';
import { SelectionGroupingComponent } from '@hcworkspace/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxToolbarComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
import { of } from 'rxjs';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { GroupingService } from '../../services/grouping.service';
import { NotificationService } from '../../services/notification.service';
import { SummaryNotificationsComponent } from '../summary-notifications/summary-notifications.component';
import { SummaryToolbarComponent } from './summary-toolbar.component';

describe('SummaryToolbarComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const notificationServiceStub = {
        notifications$: new Subject().asObservable(),
      };

      const groupPickerServiceStub = {
        setSelectedGroups() {},
        selectedGroupIds$: of([]),
      };

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
        declarations: [
          SummaryToolbarComponent,
          MockComponent(SummaryNotificationsComponent),
          MockComponent(SelectionGroupingComponent),
          MockComponent(DxToolbarComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: NotificationService, useFactory: () => notificationServiceStub },
          { provide: GroupingService, useFactory: () => groupPickerServiceStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryToolbarComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('grouping', () => {
    it('should update the group picker service with the currently selected grouping when the item groupings changed event is emitted', () => {
      const groupingService = TestBed.inject(GroupingService);
      const selectedGroupsSpy = spyOn(groupingService, 'setSelectedGroups');

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.groupingIds = ['group-id'];
      component.onItemGroupingsChanged();

      expect(selectedGroupsSpy).toHaveBeenCalledWith(['group-id']);
    });

    it('should load the available groups from the group picker service', () => {
      const groupingService = TestBed.inject(GroupingService);
      groupingService.allGroups$ = of([{ id: 'group-id', name: 'group-name' }]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let emittedGroups;
      component.allGroups$.subscribe((groups) => (emittedGroups = groups));
      expect(emittedGroups).toEqual([{ id: 'group-id', name: 'group-name' }]);
    });

    it('should load the existing selected groupIds from the group picker service', () => {
      const groupingService = TestBed.inject(GroupingService);
      groupingService.selectedGroupIds$ = of(['group-id1', 'group-id2']);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.groupingIds.length).toEqual(2);
    });

    it('show the popup when the grouping button is clicked', () => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'itemGroupingBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
      expect(popup.visible).toBeTruthy();
    });

    it('should display the popup next to the button that was clicked in the toolbar', () => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'itemGroupingBtn');
      fixture.detectChanges();

      const poisition = fixture.debugElement.query(By.directive(DxoPositionTestDoubleComponent))
        .componentInstance as DxoPositionTestDoubleComponent;
      expect(poisition.of).toEqual('#itemGroupingBtn');
    });

    it('should resize the the popup after it is shown to auto fit the projected content', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'itemGroupingBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
      const args = { component: { repaint: jasmine.createSpy('repaint') } };
      popup.onShown.emit(args);

      tick();
      expect(args.component.repaint).toHaveBeenCalled();
    }));

    it('should remove all padding from the the the popup', () => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'itemGroupingBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
      const contentElement = { style: { padding: undefined } }
      const args = { component: { _$content: [{ style: {} }], content: () => contentElement } };
      popup.onContentReady.emit(args);

      expect(contentElement.style.padding).toEqual('0');
    });

    it('should disable shading on popup for the notifications', () => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'itemGroupingBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;

      expect(popup.shading).toBeFalsy();
    });
  });

  describe('notifications', () => {
    it('show the popup when the notifications button is clicked', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
      expect(popup.visible).toBeTruthy();
    });

    it('show hide the popup when the notifications button is clicked while open', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
      expect(popup.visible).toBeFalsy();
    });

    it('should display the popup next to the button that was clicked in the toolbar', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const poisition = fixture.debugElement.query(By.directive(DxoPositionTestDoubleComponent))
        .componentInstance as DxoPositionTestDoubleComponent;
      expect(poisition.of).toEqual('#notificationBtn');
    });

    it('should resize the the popup after it is shown to auto fit the projected content', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
      const args = { component: { repaint: jasmine.createSpy('repaint') } };
      popup.onShown.emit(args);

      tick();
      expect(args.component.repaint).toHaveBeenCalled();
    }));

    it('should remove all padding from the the the popup', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;
        const contentElement = { style: { padding: undefined } }
        const args = { component: { _$content: [{ style: {} }], content: () => contentElement } };
        popup.onContentReady.emit(args);
  
        expect(contentElement.style.padding).toEqual('0');
    });

    it('show the summary notification component within the popup when the notifications button is clicked', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;

      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const notificationsComponent = fixture.debugElement.query(By.directive(SummaryNotificationsComponent))
        .componentInstance as SummaryNotificationsComponent;
      expect(notificationsComponent).toBeTruthy();
    });

    it('Hide notification icon when there is no notifications available', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      fixture.detectChanges();

      const notificationsIcon = fixture.debugElement.query(By.css('#notificationsBtn'));
      expect(notificationsIcon).toBeNull();
    });

    it('should hide the notification popup when there is no notifications', () => {
      const notificationService = TestBed.inject(NotificationService);
      const notificationsSubject = new BehaviorSubject([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);
      notificationService.notifications$ = notificationsSubject.asObservable();

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      fixture.componentInstance.toolbarPopupVisible = true;
      fixture.detectChanges();

      notificationsSubject.next([]);
      fixture.detectChanges();

      const notificationsPopup = fixture.debugElement
        .query(By.directive(DxPopupTestDoubleComponent))
        .injector.get(DxPopupTestDoubleComponent);
      expect(notificationsPopup.visible).toEqual(false);
    });

    it('should disable shading on popup for the notifications', () => {
      const notificationService = TestBed.inject(NotificationService);
      notificationService.notifications$ = of([
        {
          heading: 'Price Update Heading',
          message: 'Price Update Message',
          type: 'info',
          priority: 1,
        } as SummaryNotificationModel,
      ]);

      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      const component = fixture.componentInstance;
      component.onToolbarButtonClicked({}, 'notificationBtn');
      fixture.detectChanges();

      const popup = fixture.debugElement.query(By.directive(DxPopupTestDoubleComponent))
        .componentInstance as DxPopupTestDoubleComponent;

      expect(popup.shading).toBeFalsy();
    });
  });
});
