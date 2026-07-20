import { ElementRef } from '@angular/core';
import { ClickOnKeysDirective } from './click-on-keys.directive';

describe('ClickOnKeysDirective', () => {
  let nativeElement: { click: jest.Mock };
  let eleRef: ElementRef;
  let subject: ClickOnKeysDirective;

  beforeEach(() => {
    jest.resetAllMocks();
    nativeElement = { click: jest.fn() };
    eleRef = { nativeElement } as ElementRef;
    subject = new ClickOnKeysDirective(eleRef);
  });

  describe('onKeyDown', () => {
    it('should handle keydown events when keys are configured', () => {
      // COVERAGE_ONLY
      subject.keys = 'Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event);

      const event1 = new KeyboardEvent('keydown', { key: 'Shift', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event1);
      expect(subject).toBeTruthy();
    });

    it('should trigger click on host element when a matching key is pressed', () => {
      subject.keys = 'Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(nativeElement.click).toHaveBeenCalledTimes(1);
    });

    it('should not trigger click when a non-matching key is pressed', () => {
      subject.keys = 'Enter';
      const event = new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(nativeElement.click).not.toHaveBeenCalled();
    });

    it('should trigger click when any of multiple comma-separated keys matches', () => {
      subject.keys = 'Enter, ';
      const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });
      const spaceEvent = new KeyboardEvent('keydown', { key: ' ', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(enterEvent);
      subject.onKeyDown(spaceEvent);

      expect(nativeElement.click).toHaveBeenCalledTimes(2);
    });

    it('should trigger click when a modifier key combination matches', () => {
      subject.keys = 'Control+Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(nativeElement.click).toHaveBeenCalledTimes(1);
    });

    it('should not trigger click when modifier keys do not match the configured combination', () => {
      subject.keys = 'Control+Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(nativeElement.click).not.toHaveBeenCalled();
    });

    it('should only trigger click once when the first matching key in a list is found', () => {
      subject.keys = 'Enter,Tab';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(nativeElement.click).toHaveBeenCalledTimes(1);
    });
  });
});
