import { ElementRef } from '@angular/core';
import { ClickOnEnterOrSpaceDirective } from './click-on-enter-or-space.directive';

describe('ClickOnEnterOrSpaceDirective', () => {
  let nativeElement: { click: jest.Mock };
  let eleRef: ElementRef;
  let subject: ClickOnEnterOrSpaceDirective;

  beforeEach(() => {
    jest.resetAllMocks();
    nativeElement = { click: jest.fn() };
    eleRef = { nativeElement } as unknown as ElementRef;
    subject = new ClickOnEnterOrSpaceDirective(eleRef);
  });

  describe('component creation', () => {
    it('should create an instance', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('onKeyDown', () => {
    it('should call click on the host element when Enter key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event);
      expect(nativeElement.click).toHaveBeenCalledTimes(1);
    });

    it('should call click on the host element when Space key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: ' ', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event);
      expect(nativeElement.click).toHaveBeenCalledTimes(1);
    });

    it('should not call click on the host element when a non-matching key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event);
      expect(nativeElement.click).not.toHaveBeenCalled();
    });

    it('should not call click when Enter is pressed with a modifier key', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, altKey: false, shiftKey: false });
      subject.onKeyDown(event);
      expect(nativeElement.click).not.toHaveBeenCalled();
    });
  });
});
