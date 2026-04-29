import { TestBed } from '@angular/core/testing';
import { FileProcessingToastService } from './file-processing-toast.service';
import { ToastNotificationType } from '@hcworkspace/building-materials/file-processing/model';

describe('FileProcessingToastService', () => {
  let service: FileProcessingToastService;

  beforeEach(() => {
    jest.useFakeTimers();
    TestBed.configureTestingModule({ providers: [FileProcessingToastService] });
    service = TestBed.inject(FileProcessingToastService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have toast as null', () => {
      expect(service.toast()).toBeNull();
    });

    it('should have isVisible as false', () => {
      expect(service.isVisible()).toBe(false);
    });

    it('should have DISMISS_DELAY of 5000', () => {
      expect(service.DISMISS_DELAY).toBe(5000);
    });
  });

  describe('show()', () => {
    it('should set toast and make isVisible true', () => {
      const notification = { message: 'Success!', type: ToastNotificationType.Success };

      service.show(notification);

      expect(service.toast()).toEqual(notification);
      expect(service.isVisible()).toBe(true);
    });

    it('should auto-dismiss after the default DISMISS_DELAY', () => {
      service.show({ message: 'Test', type: ToastNotificationType.Info });

      expect(service.isVisible()).toBe(true);

      jest.advanceTimersByTime(service.DISMISS_DELAY);

      expect(service.isVisible()).toBe(false);
      expect(service.toast()).toBeNull();
    });

    it('should auto-dismiss after a custom duration', () => {
      service.show({ message: 'Test', type: ToastNotificationType.Info }, 2000);

      jest.advanceTimersByTime(1999);
      expect(service.isVisible()).toBe(true);

      jest.advanceTimersByTime(1);
      expect(service.isVisible()).toBe(false);
    });

    it('should clear the previous timeout when show is called again before dismissal', () => {
      service.show({ message: 'First', type: ToastNotificationType.Info });
      jest.advanceTimersByTime(3000);

      service.show({ message: 'Second', type: ToastNotificationType.Success });
      jest.advanceTimersByTime(3000);

      expect(service.isVisible()).toBe(true);
      expect(service.toast()?.message).toBe('Second');
    });

    it('should replace the current toast immediately when called again', () => {
      const first = { message: 'First', type: ToastNotificationType.Info };
      const second = { message: 'Second', type: ToastNotificationType.Success };

      service.show(first);
      service.show(second);

      expect(service.toast()).toEqual(second);
    });
  });

  describe('dismiss()', () => {
    it('should set toast to null and isVisible to false', () => {
      service.show({ message: 'Test', type: ToastNotificationType.Warning });

      service.dismiss();

      expect(service.toast()).toBeNull();
      expect(service.isVisible()).toBe(false);
    });

    it('should set _timeoutId to null after dismiss', () => {
      service.show({ message: 'Test', type: ToastNotificationType.Info });

      service.dismiss();

      expect((service as any)._timeoutId).toBeNull();
    });

    it('should cancel the pending timeout so it does not fire after manual dismiss', () => {
      service.show({ message: 'Test', type: ToastNotificationType.Info });

      service.dismiss();

      // timer should be cancelled — advancing past DISMISS_DELAY must not re-dismiss or throw
      jest.advanceTimersByTime(service.DISMISS_DELAY);

      expect(service.toast()).toBeNull();
      expect(service.isVisible()).toBe(false);
    });

    it('should allow show() to register a fresh timeout after manual dismiss', () => {
      service.show({ message: 'First', type: ToastNotificationType.Info });
      service.dismiss();

      // After dismiss(), _timeoutId is null — show() must not try to clearTimeout(null)
      // and must correctly schedule a new timer for the second toast
      const second = { message: 'Second', type: ToastNotificationType.Success };
      service.show(second);

      expect(service.toast()).toEqual(second);

      jest.advanceTimersByTime(service.DISMISS_DELAY);

      expect(service.isVisible()).toBe(false);
    });

    it('should not throw when called when toast is already null', () => {
      expect(() => service.dismiss()).not.toThrow();
      expect(service.toast()).toBeNull();
    });
  });
});
