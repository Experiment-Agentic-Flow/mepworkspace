import { TestBed, inject } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService]
    });
    jest.spyOn(window.console, 'log').mockImplementation(() => {});
    jest.spyOn(window.console, 'error').mockImplementation(() => {});
    jest.spyOn(window.console, 'warn').mockImplementation(() => {});
  });

  it('should be created', inject([ToastService], (service: ToastService) => {
    expect(service).toBeTruthy();
  }));

  it('should call info if a create toast of type info is called', inject([ToastService], (service: ToastService) => {
    jest.spyOn(service, 'info').mockImplementation(() => {});
    service.createToast('test', 'info');
    expect(service.info).toHaveBeenCalled();
  }));

  it('should call error if a create toast of type error is called', inject([ToastService], (service: ToastService) => {
    jest.spyOn(service, 'error').mockImplementation(() => {});
    service.createToast('test', 'error');
    expect(service.error).toHaveBeenCalled();
  }));

  it('should call success if a create toast of type success is called', inject(
    [ToastService],
    (service: ToastService) => {
      jest.spyOn(service, 'success').mockImplementation(() => {});
      service.createToast('test', 'success');
      expect(service.success).toHaveBeenCalled();
    }
  ));

  it('should call warning if a create toast of type warning is called', inject(
    [ToastService],
    (service: ToastService) => {
      jest.spyOn(service, 'warning').mockImplementation(() => {});
      service.createToast('test', 'warning');
      expect(service.warning).toHaveBeenCalled();
    }
  ));

  it('should call custom if a create toast of type custom is called', inject(
    [ToastService],
    (service: ToastService) => {
      jest.spyOn(service, 'custom').mockImplementation(() => {});
      service.createToast('test', 'custom');
      expect(service.custom).toHaveBeenCalled();
    }
  ));

  it('should call info if a create toast is called with no type', inject([ToastService], (service: ToastService) => {
    jest.spyOn(service, 'info').mockImplementation(() => {});
    service.createToast('test', '');
    expect(service.info).toHaveBeenCalled();
  }));

  it('should log to the console when an info toast is created', inject([ToastService], (service: ToastService) => {
    service.info('test');
    expect(window.console.log).toHaveBeenCalled();

    service.info('msg', 'id', 2);
    expect(service.messageOptions.message).toEqual('msg');
  }));

  it('should log to the console when an error toast is created', inject([ToastService], (service: ToastService) => {
    service.error('test');
    expect(window.console.error).toHaveBeenCalled();

    service.error('error', 'id', 2);
    expect(service.messageOptions.message).toEqual('error');
  }));

  it('should log to the console when a success toast is created', inject([ToastService], (service: ToastService) => {
    service.success('test');
    expect(window.console.log).toHaveBeenCalled();

    service.success('success', 'id', 2);
    expect(service.messageOptions.message).toEqual('success');
  }));

  it('should log to the console when a warning toast is created', inject([ToastService], (service: ToastService) => {
    service.warning('test');
    expect(window.console.warn).toHaveBeenCalled();

    service.warning('warning', 'id', 2);
    expect(service.messageOptions.message).toEqual('warning');
  }));

  it('should log to the console when a custom toast is created', inject([ToastService], (service: ToastService) => {
    service.custom('test');
    expect(window.console.warn).toHaveBeenCalled();

    service.custom('custom', 'id', 2);
    expect(service.messageOptions.message).toEqual('custom');
  }));
});
