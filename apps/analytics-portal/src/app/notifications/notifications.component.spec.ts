import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { of } from 'rxjs';
import { NotificationViewModel } from '../models/notification-view-model';
import { NotificationsComponent } from './notifications.component';
import * as moment from 'moment';
import { NotificationDisplayStatus } from '../models/notification-display-status';
import { MockStateService } from '../../testing/mocks/mock-state.service';
import { MockLifeCycleService } from '../../testing/mocks/mock-life-cycle.service';
import { LifeCycleService } from '../services/life-cycle.service';
import { StateService } from '../services/state.service';

const getMockNotificationViewModel = (): NotificationViewModel => {
  const viewModel = new NotificationViewModel();
  viewModel.sentDate = moment.utc(new Date()).format();
  viewModel.displayStatus = NotificationDisplayStatus.read;
  viewModel.subject = 'This is a sample subject This is a sample subject This is a sample subject This is a sample subject';
  viewModel.notificationLogId = '123456789';
  viewModel.userNotificationId = 123456789;

  return viewModel;
};

describe('NotificationsComponent', () => {
  let component: NotificationsComponent;
  let fixture: ComponentFixture<NotificationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotificationsComponent],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: LifeCycleService, useClass: MockLifeCycleService }
      ],
      imports: [ModalModule.forRoot(), OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NotificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set selectedItem to null when calling hideSelected', () => {
    component.hideSelected();
    expect(component.selectedItem).toBeNull();
  });

  it('should call unsubscribeSubscriptiosn on ngOnDestroy', () => {
    const unsubSpy = spyOn(component.lifeCycleService, 'unsubscribeSubscriptions');
    component.ngOnDestroy();
    expect(unsubSpy).toHaveBeenCalled();
  });

  it('should set the selectedItem when calling openNotification', () => {
    const viewModel = getMockNotificationViewModel();
    component.openNotification(viewModel);
    expect(component.selectedItem.sentDate).toEqual(viewModel.sentDate);
    expect(component.selectedItem.displayStatus).toEqual(viewModel.displayStatus);
    expect(component.selectedItem.subject).toEqual(viewModel.subject);
    expect(component.selectedItem.notificationLogId).toEqual(viewModel.notificationLogId);
    expect(component.selectedItem.userNotificationId).toEqual(viewModel.userNotificationId);
  });
});
