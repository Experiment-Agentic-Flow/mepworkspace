import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesFacade } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { ApiMessagesPresenterService } from './api-messages-presenter.service';

describe('ApiMessagesPresenterService', () => {
  let service: ApiMessagesPresenterService;
  let facade: ApiMessagesFacade;
  let toastService: {
    error: jest.Mock;
    warning: jest.Mock;
    success: jest.Mock;
    info: jest.Mock;
  };

  beforeEach(() => {
    facade = new ApiMessagesFacade();
    toastService = {
      error: jest.fn(),
      warning: jest.fn(),
      success: jest.fn(),
      info: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ApiMessagesFacade, useValue: facade },
        { provide: MepToastService, useValue: toastService },
        { provide: TranslocoService, useValue: { translate: jest.fn().mockReturnValue('translated') } },
      ],
    });

    service = TestBed.inject(ApiMessagesPresenterService);
  });

  it('shows toast and dismisses toast messages', () => {
    const dismissSpy = jest.spyOn(facade, 'dismiss');

    facade.publish({
      id: '1',
      kind: 'error',
      message: 'Oops',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'toast',
      },
    });

    TestBed.flushEffects();

    expect(toastService.error).toHaveBeenCalledWith('Oops', 'toastError', 4000);
    expect(dismissSpy).toHaveBeenCalledWith('1');
  });

  it('stores modal messages as active', () => {
    const message: ApiMessage = {
      id: 'modal-1',
      kind: 'warning',
      message: 'Heads up',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'modal',
      },
    };

    facade.publish(message);

    TestBed.flushEffects();

    expect(service.activeModal()).toBe(message);
  });

  it('stores alert messages as active', () => {
    const message: ApiMessage = {
      id: 'alert-1',
      kind: 'info',
      message: 'Alert message',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'alert',
      },
    };

    facade.publish(message);

    TestBed.flushEffects();

    expect(service.activeAlert()).toBe(message);
    expect(toastService.info).not.toHaveBeenCalled();
  });

  it('confirmActive invokes callback and closes modal', () => {
    const onConfirm = jest.fn();
    const dismissSpy = jest.spyOn(facade, 'dismiss');

    facade.publish({
      id: 'modal-2',
      kind: 'info',
      message: 'Confirm this',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'modal',
        onConfirm,
      },
    });

    TestBed.flushEffects();

    service.confirmActive();

    expect(onConfirm).toHaveBeenCalled();
    expect(dismissSpy).toHaveBeenCalledWith('modal-2');
    expect(service.activeModal()).toBeNull();
  });

  it('cancelActive invokes callback and closes modal', () => {
    const onCancel = jest.fn();
    const dismissSpy = jest.spyOn(facade, 'dismiss');

    facade.publish({
      id: 'modal-3',
      kind: 'info',
      message: 'Cancel this',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'modal',
        onCancel,
      },
    });

    TestBed.flushEffects();

    service.cancelActive();

    expect(onCancel).toHaveBeenCalled();
    expect(dismissSpy).toHaveBeenCalledWith('modal-3');
    expect(service.activeModal()).toBeNull();
  });

  it('dismisses messages with delivery none', () => {
    const dismissSpy = jest.spyOn(facade, 'dismiss');

    facade.publish({
      id: 'none-1',
      kind: 'info',
      message: 'Ignore me',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'none',
      },
    });

    TestBed.flushEffects();

    expect(dismissSpy).toHaveBeenCalledWith('none-1');
    expect(toastService.info).not.toHaveBeenCalled();
  });

  it('opens the next modal after closing the active one', () => {
    facade.publish({
      id: 'modal-4',
      kind: 'warning',
      message: 'First',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'modal',
      },
    });
    facade.publish({
      id: 'modal-5',
      kind: 'warning',
      message: 'Second',
      createdAt: 2,
      source: 'app',
      options: {
        delivery: 'modal',
      },
    });

    TestBed.flushEffects();

    expect(service.activeModal()?.id).toBe('modal-4');

    service.closeActive();

    expect(service.activeModal()?.id).toBe('modal-5');
  });

  it('opens the next alert after closing the active one', () => {
    const dismissSpy = jest.spyOn(facade, 'dismiss');

    facade.publish({
      id: 'alert-2',
      kind: 'warning',
      message: 'First',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'alert',
      },
    });
    facade.publish({
      id: 'alert-3',
      kind: 'warning',
      message: 'Second',
      createdAt: 2,
      source: 'app',
      options: {
        delivery: 'alert',
      },
    });

    TestBed.flushEffects();

    expect(service.activeAlert()?.id).toBe('alert-2');

    service.closeAlert();

    expect(dismissSpy).toHaveBeenCalledWith('alert-2');
    expect(service.activeAlert()?.id).toBe('alert-3');
  });

  it('uses title when showing toast', () => {
    facade.publish({
      id: 'toast-1',
      kind: 'info',
      title: 'Title text',
      message: 'Body',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'toast',
        toastDurationMs: 1000,
      },
    });

    TestBed.flushEffects();

    expect(toastService.info).toHaveBeenCalledWith('Title text', 'toastInfo', 1000);
  });

  it('uses translated fallback when message and title are missing', () => {
    const transloco = TestBed.inject(TranslocoService) as { translate: jest.Mock };

    facade.publish({
      id: 'toast-2',
      kind: 'error',
      title: undefined,
      message: '',
      createdAt: 1,
      source: 'http',
      statusCode: 500,
      options: {
        delivery: 'toast',
      },
    });

    TestBed.flushEffects();

    expect(transloco.translate).toHaveBeenCalledWith('errors.general', {
      statusCode: 500,
      statusText: 'Error',
    });
    expect(toastService.error).toHaveBeenCalledWith('translated', 'toastError', 4000);
  });

  it('uses warning and success toast channels', () => {
    facade.publish({
      id: 'toast-warning',
      kind: 'warning',
      message: 'Be careful',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'toast',
      },
    });
    facade.publish({
      id: 'toast-success',
      kind: 'success',
      message: 'All good',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'toast',
      },
    });

    TestBed.flushEffects();

    expect(toastService.warning).toHaveBeenCalledWith('Be careful', 'toastWarning', 4000);
    expect(toastService.success).toHaveBeenCalledWith('All good', 'toastSuccess', 4000);
  });

  it('uses translated fallback with status code 0 when missing', () => {
    const transloco = TestBed.inject(TranslocoService) as { translate: jest.Mock };

    facade.publish({
      id: 'toast-3',
      kind: 'info',
      title: undefined,
      message: '',
      createdAt: 1,
      source: 'http',
      options: {
        delivery: 'toast',
      },
    });

    TestBed.flushEffects();

    expect(transloco.translate).toHaveBeenCalledWith('errors.general', {
      statusCode: '0',
      statusText: 'Error',
    });
    expect(toastService.info).toHaveBeenCalledWith('translated', 'toastInfo', 4000);
  });
});
