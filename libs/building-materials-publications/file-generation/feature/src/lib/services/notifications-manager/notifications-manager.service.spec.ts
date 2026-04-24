import { TestBed } from '@angular/core/testing';
import { ToastNotificationTypes } from '@hcworkspace/building-materials-publications/file-generation/model';
import { NotificationsManagerService } from './notifications-manager.service';

describe('NotificationsManagerService', () => {
  let service: NotificationsManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationsManagerService],
    });

    service = TestBed.inject(NotificationsManagerService);
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with no toast config', () => {
    expect(service.toastConfig()).toBeNull();
  });

  it('should set success toast as visible when showSuccess is called', () => {
    service.showSuccess('Success title', 'Success message');

    expect(service.toastConfig()).toEqual({
      title: 'Success title',
      message: 'Success message',
      type: ToastNotificationTypes.Success,
      visible: true,
    });
  });

  it('should set info toast as visible when showInfo is called', () => {
    service.showInfo('Info title', 'Info message');

    expect(service.toastConfig()).toEqual({
      title: 'Info title',
      message: 'Info message',
      type: ToastNotificationTypes.Info,
      visible: true,
    });
  });

  it('should set warning toast as visible when showWarning is called', () => {
    service.showWarning('Warning title', 'Warning message');

    expect(service.toastConfig()).toEqual({
      title: 'Warning title',
      message: 'Warning message',
      type: ToastNotificationTypes.Warning,
      visible: true,
    });
  });

  it('should set error toast as visible when showError is called', () => {
    service.showError('Error title', 'Error message');

    expect(service.toastConfig()).toEqual({
      title: 'Error title',
      message: 'Error message',
      type: ToastNotificationTypes.Error,
      visible: true,
    });
  });

  it('should use empty defaults for title and message when not provided', () => {
    service.showSuccess();

    expect(service.toastConfig()).toEqual({
      title: '',
      message: '',
      type: ToastNotificationTypes.Success,
      visible: true,
    });
  });

  it('should use empty defaults for info, warning, and error when not provided', () => {
    service.showInfo();
    expect(service.toastConfig()).toEqual({
      title: '',
      message: '',
      type: ToastNotificationTypes.Info,
      visible: true,
    });

    service.showWarning();
    expect(service.toastConfig()).toEqual({
      title: '',
      message: '',
      type: ToastNotificationTypes.Warning,
      visible: true,
    });

    service.showError();
    expect(service.toastConfig()).toEqual({
      title: '',
      message: '',
      type: ToastNotificationTypes.Error,
      visible: true,
    });
  });

  it('should mark an existing toast as not visible when dismissToast is called', () => {
    service.showInfo('Info title', 'Info message');

    service.dismissToast();

    expect(service.toastConfig()).toEqual({
      title: 'Info title',
      message: 'Info message',
      type: ToastNotificationTypes.Info,
      visible: false,
    });
  });

  it('should keep toast config as null when dismissToast is called without a toast', () => {
    service.dismissToast();

    expect(service.toastConfig()).toBeNull();
  });

  it('should auto dismiss toast after 5000ms', () => {
    service.showSuccess('Success title', 'Success message');

    jest.advanceTimersByTime(4999);
    expect(service.toastConfig()?.visible).toBe(true);

    jest.advanceTimersByTime(1);
    expect(service.toastConfig()?.visible).toBe(false);
  });

  it('should clear previous timeout when showing a new toast before auto dismiss', () => {
    const clearTimeoutSpy = jest.spyOn(globalThis, 'clearTimeout');

    service.showSuccess('First title', 'First message');
    jest.advanceTimersByTime(3000);
    service.showError('Second title', 'Second message');

    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(2000);
    expect(service.toastConfig()?.visible).toBe(true);

    jest.advanceTimersByTime(3000);
    expect(service.toastConfig()?.visible).toBe(false);
  });
});
