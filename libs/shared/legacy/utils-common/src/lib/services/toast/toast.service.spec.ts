import { TestBed, inject } from '@angular/core/testing';

import { ToastService, devextremeUi } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService],
    });
    jest.spyOn(window.console, 'log');
    jest.spyOn(window.console, 'error');
    jest.spyOn(window.console, 'warn');

    jest.spyOn(devextremeUi, 'notify');
  });

  it('should be created', inject([ToastService], (service: ToastService) => {
    expect(service).toBeTruthy();
  }));

  it('should call info if a create toast of type info is called', inject([ToastService], (service: ToastService) => {
    jest.spyOn(service, 'info');

    service.createToast('test', 'info');

    expect(service.info).toHaveBeenCalled();
  }));

  it('should call error if a create toast of type error is called', inject([ToastService], (service: ToastService) => {
    jest.spyOn(service, 'error');

    service.createToast('test', 'error');

    expect(service.error).toHaveBeenCalled();
  }));

  it('should call success if a create toast of type success is called', inject(
    [ToastService],
    (service: ToastService) => {
      jest.spyOn(service, 'success');

      service.createToast('test', 'success');

      expect(service.success).toHaveBeenCalled();
    }
  ));

  it('should call warning if a create toast of type warning is called', inject(
    [ToastService],
    (service: ToastService) => {
      jest.spyOn(service, 'warning');

      service.createToast('test', 'warning');

      expect(service.warning).toHaveBeenCalled();
    }
  ));

  it('should call custom if a create toast of type custom is called', inject(
    [ToastService],
    (service: ToastService) => {
      jest.spyOn(service, 'custom');

      service.createToast('test', 'custom');

      expect(service.custom).toHaveBeenCalled();
    }
  ));

  it('should call info if a create toast is called with no type', inject([ToastService], (service: ToastService) => {
    jest.spyOn(service, 'info');

    service.createToast('test', '');

    expect(service.info).toHaveBeenCalled();
  }));

  it('should log to the console when an info toast is created', inject([ToastService], (service: ToastService) => {
    service.info('test');

    expect(window.console.log).toHaveBeenCalled();
  }));

  it('should log to the console when an error toast is created', inject([ToastService], (service: ToastService) => {
    service.error('test');

    expect(window.console.error).toHaveBeenCalled();
  }));

  it('should log to the console when a success toast is created', inject([ToastService], (service: ToastService) => {
    service.success('test');

    expect(window.console.log).toHaveBeenCalled();
  }));

  it('should log to the console when a warning toast is created', inject([ToastService], (service: ToastService) => {
    service.warning('test');

    expect(window.console.warn).toHaveBeenCalled();
  }));

  it('should log to the console when a custom toast is created', inject([ToastService], (service: ToastService) => {
    service.custom('test');

    expect(window.console.warn).toHaveBeenCalled();
  }));

  describe('multiLineToastTemplate()', () => {
    it('should generate HTML for a multi-line toast message using the provided array of strings', () => {
      const service = TestBed.inject(ToastService);
      service.messageOptions = <any>{
        messageArray: ['Error Number 1', 'Error Number 2'],
      };

      const result = service.multiLineToastTemplate();

      const expected = '<span>Error Number 1</span><br><span>Error Number 2</span>';

      expect(result.innerHTML).toEqual(expected);
    });
  });

  describe('multiline error messages', () => {
    it('should use multiLineToastTemplate for a multi-line error message', (done) => {
      const service = TestBed.inject(ToastService);
      const multilineErrorMessage = ['Error Number 1', 'Error Number 2'];
      (devextremeUi.notify as jest.Mock).mockImplementation((messageOptions) => {
        expect(messageOptions.contentTemplate().outerHTML).toBe(service.multiLineToastTemplate().outerHTML);
        done();
      });

      service.error('', 'toastError', 2000, multilineErrorMessage);
    });

    it('should clear the messageArray after use if a multi-line error message was used', (done) => {
      const service = TestBed.inject(ToastService);
      const multilineErrorMessage = ['Error Number 1', 'Error Number 2'];

      (devextremeUi.notify as jest.Mock).mockImplementation((messageOptions) => {
        setTimeout(() => {
          expect(service.messageOptions.messageArray).toBeNull();

          done();
        }, 3000);
      });

      service.error('', 'toastError', 2000, multilineErrorMessage);
    });
  });
});
