import { ElementRef } from '@angular/core';
import { ClickOnEnterDirective } from './click-on-enter.directive';

describe('ClickOnEnterDirective', () => {
  let eleRef: ElementRef;
  let subject: ClickOnEnterDirective;

  beforeEach(() => {
    jest.resetAllMocks();
    eleRef = { nativeElement: { click: jest.fn() } as unknown as HTMLElement };
    subject = new ClickOnEnterDirective(eleRef);
  });

  describe('component creation', () => {
    it('should create an instance', () => {
      // COVERAGE_ONLY
      const eleRef: ElementRef = { nativeElement: {} };
      const subject = new ClickOnEnterDirective(eleRef);
      expect(subject).toBeTruthy();
    });
  });

  describe('Enter key click behavior', () => {
    it('should trigger a click on the host element when Enter key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(eleRef.nativeElement.click).toHaveBeenCalledTimes(1);
    });

    it('should not trigger a click when a non-Enter key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: 'Space', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(eleRef.nativeElement.click).not.toHaveBeenCalled();
    });

    it('should not trigger a click when Enter is pressed with Ctrl modifier', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(eleRef.nativeElement.click).not.toHaveBeenCalled();
    });

    it('should not trigger a click when Enter is pressed with Shift modifier', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: true });

      subject.onKeyDown(event);

      expect(eleRef.nativeElement.click).not.toHaveBeenCalled();
    });
  });
});
