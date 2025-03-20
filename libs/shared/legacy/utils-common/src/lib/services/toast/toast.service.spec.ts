import { TestBed, inject } from '@angular/core/testing';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { ToastService, devextremeUi } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService],
    });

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

  it('should log when an info toast is created', inject([ToastService], (service: ToastService) => {
    service.info('test');

    expect(TestBed.inject(Logger).log).toHaveBeenCalled();
  }));

  it('should log when an error toast is created', inject([ToastService], (service: ToastService) => {
    service.error('test');

    expect(TestBed.inject(Logger).error).toHaveBeenCalled();
  }));

  it('should log when a success toast is created', inject([ToastService], (service: ToastService) => {
    service.success('test');

    expect(TestBed.inject(Logger).log).toHaveBeenCalled();
  }));

  it('should log when a warning toast is created', inject([ToastService], (service: ToastService) => {
    service.warning('test');

    expect(TestBed.inject(Logger).warn).toHaveBeenCalled();
  }));

  it('should log when a custom toast is created', inject([ToastService], (service: ToastService) => {
    service.custom('test');

    expect(TestBed.inject(Logger).warn).toHaveBeenCalled();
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
        }, 200);
      });

      service.error('', 'toastError', 2000, multilineErrorMessage);
    });
  });
});
