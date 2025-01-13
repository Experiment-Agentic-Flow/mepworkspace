import { TestBed, inject } from '@angular/core/testing';
import { MepToastService, devextremeUi } from './mep-toast.service';

describe('MepToastService', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [MepToastService],
    });
    jest.spyOn(window.console, 'log');
    jest.spyOn(window.console, 'error');
    jest.spyOn(window.console, 'warn');

    jest.spyOn(devextremeUi, 'notify');
  });

  it('should be created', inject([MepToastService], (service: MepToastService) => {
    expect(service).toBeTruthy();
  }));

  it('should call info if a create toast of type info is called', inject(
    [MepToastService],
    (service: MepToastService) => {
      jest.spyOn(service, 'info');

      service.createToast('test', 'info');

      expect(service.info).toHaveBeenCalled();
    }
  ));

  it('should call error if a create toast of type error is called', inject(
    [MepToastService],
    (service: MepToastService) => {
      jest.spyOn(service, 'error');

      service.createToast('test', 'error');

      expect(service.error).toHaveBeenCalled();
    }
  ));

  it('should call success if a create toast of type success is called', inject(
    [MepToastService],
    (service: MepToastService) => {
      jest.spyOn(service, 'success');

      service.createToast('test', 'success');

      expect(service.success).toHaveBeenCalled();
    }
  ));

  it('should call warning if a create toast of type warning is called', inject(
    [MepToastService],
    (service: MepToastService) => {
      jest.spyOn(service, 'warning');

      service.createToast('test', 'warning');

      expect(service.warning).toHaveBeenCalled();
    }
  ));

  it('should call custom if a create toast of type custom is called', inject(
    [MepToastService],
    (service: MepToastService) => {
      jest.spyOn(service, 'custom');

      service.createToast('test', 'custom');

      expect(service.custom).toHaveBeenCalled();
    }
  ));

  it('should call info if a create toast is called with no type', inject(
    [MepToastService],
    (service: MepToastService) => {
      jest.spyOn(service, 'info');

      service.createToast('test', '');

      expect(service.info).toHaveBeenCalled();
    }
  ));

  it('should log to the console when an info toast is created', inject(
    [MepToastService],
    (service: MepToastService) => {
      service.info('test');

      expect(window.console.log).toHaveBeenCalled();
    }
  ));

  it('should log to the console when an error toast is created', inject(
    [MepToastService],
    (service: MepToastService) => {
      service.error('test');

      expect(window.console.error).toHaveBeenCalled();
    }
  ));

  it('should log to the console when a success toast is created', inject(
    [MepToastService],
    (service: MepToastService) => {
      service.success('test');

      expect(window.console.log).toHaveBeenCalled();
    }
  ));

  it('should log to the console when a warning toast is created', inject(
    [MepToastService],
    (service: MepToastService) => {
      service.warning('test');

      expect(window.console.warn).toHaveBeenCalled();
    }
  ));

  it('should log to the console when a custom toast is created', inject(
    [MepToastService],
    (service: MepToastService) => {
      service.custom('test');

      expect(window.console.warn).toHaveBeenCalled();
    }
  ));

  describe('multiLineToastTemplate()', () => {
    it('should generate HTML for a multi-line toast message using the provided array of strings', () => {
      const service = TestBed.inject(MepToastService);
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
      const service = TestBed.inject(MepToastService);
      const multilineErrorMessage = ['Error Number 1', 'Error Number 2'];
      jest.spyOn(devextremeUi, 'notify').mockImplementation((messageOptions) => {
        expect(messageOptions.contentTemplate).toBe(service.multiLineToastTemplate);
        done();
      });

      service.error('', 'toastError', 2000, multilineErrorMessage);
    });

    it('should clear the messageArray after use if a multi-line error message was used', () => {
      const service = TestBed.inject(MepToastService);
      const multilineErrorMessage = ['Error Number 1', 'Error Number 2'];

      service.error('', 'toastError', 2000, multilineErrorMessage);

      expect(service.messageOptions.messageArray).toBeNull();
    });
  });
});
