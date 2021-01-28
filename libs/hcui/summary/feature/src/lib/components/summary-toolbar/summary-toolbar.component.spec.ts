import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxoPositionTestDoubleComponent,
  DxPopupTestDoubleComponent,
} from '@hcworkspace/devextreme-test-doubles';
import { SelectionGroupingComponent } from '@hcworkspace/shared/ui';
import { TranslocoTestingModule, TranslocoService, TranslocoPipe } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { Subject } from 'rxjs';
import { of } from 'rxjs';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { NotificationService } from '../../services/notification.service';
import { SummaryNotificationsComponent } from '../summary-notifications/summary-notifications.component';
import { SummaryToolbarComponent } from './summary-toolbar.component';

describe('SummaryToolbarComponent', () => {
  let component: SummaryToolbarComponent;
  let fixture: ComponentFixture<SummaryToolbarComponent>;

  beforeEach(async(() => {
    const translocoServiceStub = {
      translate() {},
      config: {
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };
    const translocoPipeStub = <any>{ transform() {} };

    const notificationServiceStub = {
      notifications$: new Subject().asObservable(),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        SummaryToolbarComponent,
        MockComponent(SummaryNotificationsComponent),
        MockComponent(SelectionGroupingComponent),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: NotificationService, useFactory: () => notificationServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item grouping visible flag to true when Item Groupings toolbar button clicked', () => {
    component.onItemGroupingsClick();

    expect(component.itemGroupingsVisible).toBeTruthy();
  });

  it('should reset item grouping visible flag to false when the item groupings popup if closed', () => {
    component.itemGroupingsVisible = true;

    component.onItemGroupingsHidden();

    expect(component.itemGroupingsVisible).toBeFalsy();
  });

  it('should do something (later) when the item groupings changed event is emitted', () => {
    component.onItemGroupingsChanged();

    // To do later: Ensure that the Ids selected are reflected in the summary grid
    expect(component).toBeTruthy();
  });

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
    const args = { component: { content: jasmine.createSpy('repaint') } };
    popup.onContentReady.emit(args);

    expect(args.component.content).toHaveBeenCalled();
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

  describe('Shading', () => {
    it('should disable shading on popup for the grouping', () => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      fixture.detectChanges();

      const groupingComponent = fixture.debugElement.query(By.directive(SelectionGroupingComponent)).injector.get(SelectionGroupingComponent);
      
      expect(groupingComponent.shading).toBeFalsy();
    });

    it('should disable shading on popup for the notifications', () => {
      const fixture = TestBed.createComponent(SummaryToolbarComponent);
      fixture.detectChanges();

      const notificationsComponent = fixture.debugElement.query(By.css('#toolbarPopup')).injector.get(DxPopupTestDoubleComponent);
      
      expect(notificationsComponent.shading).toBeFalsy();
    });
  });
});
