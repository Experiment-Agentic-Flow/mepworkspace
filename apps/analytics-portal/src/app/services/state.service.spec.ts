import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { ModalModule } from 'ngx-bootstrap/modal';
import { of } from 'rxjs';
import { ConversationViewModel } from '../models/conversation-view-model';
import { CustomerRole } from '../models/customer-role';
import { NotificationDisplayStatus } from '../models/notification-display-status';
import { NotificationViewModel } from '../models/notification-view-model';
import { UserViewModel } from '../models/user-view-model';
import { SpinnerComponent } from '../shared/spinner/spinner.component';
import { MessageService } from './message.service';
import { ModalService } from './modal.service';
import { NotificationService } from './notification.service';
import { StateService } from './state.service';
import { StorageService } from './storage.service';
import { MockStorageService } from '../../testing/mocks/mock-storage.service';
import { AlertViewModel } from 'apps/analytics-portal/src/app/models/alert-view-model';
import { MockProvider } from 'ng-mocks';
import { CustomerService } from './customer.service';
import { MockModalService } from '../../testing/mocks/mock-modal.service';
import { environment } from '../../environments/environment';

describe('StateService', () => {
  class MockNotificationService { }
  class MockMessageService { }

  const fakeNotifications: NotificationViewModel[] = [{
    body: 'body1',
    displaySentDate: '02/11/1973',
    displayStatus: NotificationDisplayStatus.unread,
    isRead: false,
    notificationLogId: 'notificationLogId1',
    sentDate: '1973-02-11',
    shortSubject: 'subject1',
    subject: 'subject1',
    userNotificationId: 1
  } as NotificationViewModel, {
    body: 'body2',
    displaySentDate: '02/11/1973',
    displayStatus: NotificationDisplayStatus.read,
    isRead: true,
    notificationLogId: 'notificationLogId2',
    sentDate: '1973-02-11',
    shortSubject: 'subject2',
    subject: 'subject2',
    userNotificationId: 2
  } as NotificationViewModel];

  const fakeConversations: ConversationViewModel[] = [{
    conversationId: 999,
    displaySentDate: '02/11/1973',
    displayStatus: NotificationDisplayStatus.unread,
    sentDate: '1973-02-11',
    label: 'label1',
    isRead: false
  } as ConversationViewModel, {
    conversationId: 998,
    displaySentDate: '02/11/1973',
    displayStatus: NotificationDisplayStatus.unread,
    sentDate: '1973-02-11',
    label: 'label2',
    isRead: false
  } as ConversationViewModel];

  let service: StateService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ModalService, asClass: MockModalService },
        { provide: NotificationService, asClass: MockNotificationService },
        { provide: MessageService, asClass: MockMessageService },
        { provide: StorageService, asClass: MockStorageService},
        MockProvider(CustomerService)
      ],
      imports: [ModalModule.forRoot(), OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    });

    service = TestBed.inject(StateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to unreadNotificationCount of 0', () => {
    const expectedValue = 0;
    const actualValue = service.unreadNotificationCount;
    expect(actualValue).toBe(expectedValue);
  });

  it('should default to unreadConversationCount of 0', () => {
    const expectedValue = 0;
    const actualValue = service.unreadConversationCount;
    expect(actualValue).toBe(expectedValue);
  });

  it('should update unreadNotificationCount after seeding with refreshNotifications()', () => {
    const expectedValue = 1;
    const mock = TestBed.inject(NotificationService);
    mock.getNotifications = () => of([...fakeNotifications]);
    service.refreshNotifications();
    const actualValue = service.unreadNotificationCount;
    expect(actualValue).toBe(expectedValue);
  });

  it('should update unreadConversationCount after seeding with refreshConversations()', () => {
    const expectedValue = 2;
    const mock = TestBed.inject(MessageService);
    mock.getConversations = () => [...fakeConversations];
    service.refreshConversations();
    const actualValue = service.unreadConversationCount;
    expect(actualValue).toBe(expectedValue);
  });

  it('should return the expected notifications after seeding with refreshNotifications()', () => {
    const mock = TestBed.inject(NotificationService);
    mock.getNotifications = () => of([...fakeNotifications]);
    service.refreshNotifications();

    for (let i = 0; i < service.notifications.length; i++) {
      expect(service.notifications[i].body).toBe(fakeNotifications[i].body);
      expect(service.notifications[i].displaySentDate).toBe(fakeNotifications[i].displaySentDate);
      expect(service.notifications[i].displayStatus).toBe(fakeNotifications[i].displayStatus);
      expect(service.notifications[i].isRead).toBe(fakeNotifications[i].isRead);
      expect(service.notifications[i].notificationLogId).toBe(fakeNotifications[i].notificationLogId);
      expect(service.notifications[i].sentDate).toBe(fakeNotifications[i].sentDate);
      expect(service.notifications[i].shortSubject).toBe(fakeNotifications[i].shortSubject);
      expect(service.notifications[i].subject).toBe(fakeNotifications[i].subject);
      expect(service.notifications[i].userNotificationId).toBe(fakeNotifications[i].userNotificationId);
    }
  });

  it('should return the expected conversations after seeding with refreshConversations()', () => {
    const mock = TestBed.inject(MessageService);
    mock.getConversations = () => [...fakeConversations];
    service.refreshConversations();

    for (let i = 0; i < service.conversations.length; i++) {
      expect(service.conversations[i].conversationId).toBe(fakeConversations[i].conversationId);
      expect(service.conversations[i].displaySentDate).toBe(fakeConversations[i].displaySentDate);
      expect(service.conversations[i].displayStatus).toBe(fakeConversations[i].displayStatus);
      expect(service.conversations[i].isRead).toBe(fakeConversations[i].isRead);
      expect(service.conversations[i].sentDate).toBe(fakeConversations[i].sentDate);
      expect(service.conversations[i].label).toBe(fakeConversations[i].label);
    }
  });

  it('should show a modal window when showModalProgress is called', () => {
    service.showModalProgress();
    expect(service.bsModalRef).toBeDefined();
    expect(service.bsModalRef.content).toBeDefined();
    expect(service.bsModalRef.content).toEqual(jasmine.any(SpinnerComponent));
    service.bsModalRef = null;
  });

  it('should set the loadingText in the modal window when showModalProgress with custom text is called', () => {
    service.showModalProgress('hello world');
    expect(service.bsModalRef).toBeDefined();
    expect(service.bsModalRef.content).toBeDefined();
    expect(service.bsModalRef.content).toEqual(jasmine.any(SpinnerComponent));
    expect(service.bsModalRef.content.loadingText).toEqual('hello world');
    service.bsModalRef = null;
  });

  it('should do nothing with a modal window when hideModalProgress is called before showModalProgress', () => {
    service.bsModalRef = null;
    service.hideModalProgress();
    expect(service.bsModalRef).toBeNull();
    service.bsModalRef = null;
  });

  it('should hide the modal window when hideModalProgress is called after showModalProgress', () => {
    const mock = TestBed.inject(ModalService);
    const spy = spyOn(mock, 'hide');
    service.showModalProgress();
    service.hideModalProgress();
    expect(spy).toHaveBeenCalled();
  });

  it('should mark a notification as read after calling updateConversationReadStatus', () => {
    const mock = TestBed.inject(MessageService);
    mock.getConversations = () => [...fakeConversations];
    service.refreshConversations();

    const conversationId = fakeConversations[0].conversationId;
    service.updateConversationReadStatus(conversationId);

    const actualOutput = service.conversations.filter(x => x.conversationId === conversationId);
    expect(actualOutput).toBeTruthy();
    expect(actualOutput.length).toEqual(1);
    expect(actualOutput[0].isRead).toEqual(true);

    actualOutput[0].isRead = false;
  });

  it('should gracefully handle a call to updateConversationReadStatus with an unknown conversationId', () => {
    const mock = TestBed.inject(MessageService);
    mock.getConversations = () => [...fakeConversations];
    service.refreshConversations();

    const conversationId = 123456789;
    service.updateConversationReadStatus(conversationId);

    const actualOutput = service.conversations.filter(x => x.conversationId === conversationId);
    expect(actualOutput.length).toEqual(0);
  });

  it('should mark a notification as read after calling updateNotificationReadStatus', () => {
    const mock = TestBed.inject(NotificationService);
    mock.getNotifications = () => of([...fakeNotifications]);
    service.refreshNotifications();

    const notificationLogId = fakeNotifications[0].notificationLogId;
    const userNotificationId = fakeNotifications[0].userNotificationId;
    service.updateNotificationReadStatus(notificationLogId, userNotificationId);

    const actualOutput = service.notifications.filter(x => x.notificationLogId === notificationLogId);
    expect(actualOutput).toBeTruthy();
    expect(actualOutput.length).toEqual(1);
    expect(actualOutput[0].isRead).toEqual(true);

    actualOutput[0].isRead = false;
  });

  it('should gracefully handle a call to updateNotificationReadStatus with an unknown notificationLogId', () => {
    const mock = TestBed.inject(NotificationService);
    mock.getNotifications = () => of([...fakeNotifications]);
    service.refreshNotifications();

    const notificationLogId = '123456789';
    const userNotificationId = 123456789;
    service.updateNotificationReadStatus(notificationLogId, userNotificationId);

    const actualOutput = service.notifications.filter(x => x.notificationLogId === notificationLogId);
    expect(actualOutput.length).toEqual(0);
  });

  it('should output null from accessToken by default on init', () => {
    expect(service.accessToken).toBeNull();
  });

  it('should output expected string from accessToken after calling setAccessToken', () => {
    const accessToken = 'abcdefg';
    service.setAccessToken(accessToken);
    expect(service.accessToken).toEqual(accessToken);
  });

  it('should output null from currentUser by default on init', () => {
    expect(service.currentUser).toBeNull();
  });

  it('should output expected UserViewModel from currentUser after calling setCurrentUser', () => {
    const user = new UserViewModel();
    user.userId = 'abcdefg';
    service.setCurrentUser(user);
    expect(service.currentUser.userId).toEqual(user.userId);
  });

  it('should output null from dataSharingAccepted by default on init', () => {
    expect(service.dataSharingAccepted).toBeNull();
  });

  it('should output expected dataSharingAccepted from datasharingAccepted after calling setDataSharingAccepted', () => {
    service.setDataSharingAccepted(true);
    expect(service.dataSharingAccepted).toEqual(true);
  });

  it('should output an empty array from alerts by default on init', () => {
    expect(service.alerts).toEqual([]);
  });

  it('should output expected alerts array from alerts after calling setAlerts', () => {
    const alert = new AlertViewModel();
    alert.name = 'test';
    const alerts = [alert];
    service.setAlerts(alerts);
    expect(service.alerts).toEqual(alerts);
  });

  it('should output false from hasValidToken by default on init', () => {
    expect(service.hasValidToken).toEqual(false);
  });

  it('should output expected boolean from hasValidToken after calling setHasValidToken', () => {
    service.setHasValidToken(true);
    expect(service.hasValidToken).toEqual(true);

    service.setHasValidToken(false);
    expect(service.hasValidToken).toEqual(false);
  });

  it('should output null from idToken by default on init', () => {
    expect(service.idToken).toBeNull();
  });

  it('should output expected string from idToken after calling setIdToken', () => {
    service.setIdToken('abc');
    expect(service.idToken).toEqual('abc');

    service.setIdToken('123');
    expect(service.idToken).toEqual('123');
  });

  it('should output false from isAuthenticated by default on init', () => {
    expect(service.isAuthenticated).toEqual(false);
  });

  it('should output expected boolean from isAuthenticated after calling setIsAuthenticated', () => {
    service.setIsAuthenticated(true);
    expect(service.isAuthenticated).toEqual(true);

    service.setIsAuthenticated(false);
    expect(service.isAuthenticated).toEqual(false);
  });

  it('should return false from isDirty when compared object properties match', () => {
    const testA = {
      abc: 123,
      def: 456,
      ghi: '789',
      jkl: null,
    };

    const testB = { ...testA };
    expect(service.isDirty(testA, testB)).toEqual(false);
  });

  it('should return true from isDirty when compared object properties do match', () => {
    const testA = {
      abc: 123,
      def: 456,
      ghi: '789',
      jkl: null,
    };

    const testB = { ...testA };
    testB.jkl = 'abc';

    expect(service.isDirty(testA, testB)).toEqual(true);
  });

  it('should return false from isDirty when compared object properties match but initial model has extra properties', () => {
    const testA = {
      abc: 123,
      def: 456,
      ghi: '789',
      jkl: null,
    };

    const testB = { ...testA };

    testA['mno'] = 'ABC';

    expect(service.isDirty(testA, testB)).toEqual(false);
  });

  it('should return true from isDirty when compared object properties match but current model has extra properties', () => {
    const testA = {
      abc: 123,
      def: 456,
      ghi: '789',
      jkl: null,
    };

    const testB = { ...testA };

    testB['mno'] = 'ABC';

    expect(service.isDirty(testA, testB)).toEqual(true);
  });

  it('should initialize back button behavior', () => {
    const backButtonSpy = spyOn(service, 'initBackButtonBehavior');
    service.initBackButtonBehavior();
    expect(backButtonSpy).toHaveBeenCalled();
  });

  it('should return user role if user is external', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.manufacturer;
    service.setCurrentUser(user);
    expect(service.effectiveRole).toEqual(CustomerRole.manufacturer);
  });

  it('should return stored role if user is internal, and role is not set', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    service.setCurrentUser(user);
    service.storageService.setReportRoleChoice('test');
    expect(service.effectiveRole).toEqual('test');
  });

  it('should return user role if user is internal, role is not set, and storage is empty', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    service.setCurrentUser(user);
    service.storageService.clearReportRoleChoice();
    expect(service.effectiveRole).toEqual(CustomerRole.internal.toLowerCase());
  });

  it('should return state role if set and user is internal', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    service.setCurrentUser(user);
    service.setEffectiveRole('test');
    expect(service.effectiveRole).toEqual('test');
  });

  it('should return stored id for parent if user is internal, and id is not set', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.setEffectiveParentCustomer(null);
    service.storageService.setParentCustomer('999', 'test');
    service.storageService.setReportRoleChoice(CustomerRole.manufacturer);
    expect(service.effectiveParentCustomer.id).toEqual(999);
  });

  it('should return user id for parent if user is external', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.manufacturer;
    user.customerId = 999;
    service.setCurrentUser(user);
    expect(service.effectiveParentCustomer.id).toEqual(999);
  });

  it('should return user id for parent if user is internal, role is not set, and storage is empty', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.storageService.clearParentCustomer();
    expect(service.effectiveParentCustomer.id).toEqual(888);
  });

  it('should return state id for parent if set and user is internal', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.setEffectiveParentCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    expect(service.effectiveParentCustomer.id).toEqual(999);
  });

  it('should return stored id for parent if user is internal, and id is not set', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.setEffectiveParentCustomer(null);
    service.storageService.setParentCustomer('999', 'test');
    expect(service.effectiveParentCustomer.id).toEqual(999);
  });

  it('should return user id for child if user is external and child is not set', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.manufacturer;
    user.customerId = 999;
    service.setCurrentUser(user);
    expect(service.effectiveChildCustomer.id).toEqual(999);
  });

  it('should return state id for child if user is external and child is set', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.manufacturer;
    user.customerId = 999;
    service.setCurrentUser(user);
    service.setEffectiveChildCustomer({
      name: 'testchild',
      id: 888,
      role: CustomerRole.manufacturer
    });
    expect(service.effectiveChildCustomer.id).toEqual(888);
  });

  it('should return user id for child if user is internal, role is not set, and storage is empty', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.storageService.clearChildCustomer();
    expect(service.effectiveChildCustomer.id).toEqual(888);
  });

  it('should return state id for child if set and user is internal', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.setEffectiveChildCustomer({
      name: 'test',
      id: 999,
      role: CustomerRole.manufacturer
    });
    expect(service.effectiveChildCustomer.id).toEqual(999);
  });

  it('should return stored id for child if user is internal, and id is not set', () =>{
    const user = new UserViewModel();
    user.customerRole = CustomerRole.internal;
    user.customerId = 888;
    service.setCurrentUser(user);
    service.setEffectiveChildCustomer(null);
    service.storageService.setChildCustomer('999', 'test');
    service.storageService.setReportRoleChoice(CustomerRole.manufacturer);
    expect(service.effectiveChildCustomer.id).toEqual(999);
  });

  it('should return user id for child if user is external and child is not set', () => {
    const user = new UserViewModel();
    user.customerRole = CustomerRole.manufacturer;
    user.customerId = 999;
    service.setCurrentUser(user);
    expect(service.effectiveChildCustomer.id).toEqual(999);
  });

  it('should return the reports route if a manufacturer user is non-premium', () => {
    const user = new UserViewModel();
    user.customerId = 999;
    user.customerIsPremium = false;
    spyOn(service.customerService, 'getCustomerRoleFromString').and.returnValue(CustomerRole.manufacturer);
    service.setCurrentUser(user);
    const url = service.getDefaultRouterPath();
    expect(url).toEqual(environment.defaultRouterPath);
  });

  it('should return the home route if a manufacturer user is premium', () => {
    const user = new UserViewModel();
    user.customerId = 999;
    user.customerIsPremium = true;
    spyOn(service.customerService, 'getCustomerRoleFromString').and.returnValue(CustomerRole.manufacturer);
    service.setCurrentUser(user);
    const url = service.getDefaultRouterPath();
    expect(url).toEqual('/home');
  });

});
