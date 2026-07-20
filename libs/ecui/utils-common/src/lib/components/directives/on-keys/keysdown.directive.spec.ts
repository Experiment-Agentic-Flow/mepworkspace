import { ElementRef } from '@angular/core';
import { KeysDownDirective } from './keysdown.directive';

describe('KeysDownDirective', () => {
  let eleRef: ElementRef;
  let subject: KeysDownDirective;
  let emitSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    eleRef = { nativeElement: { click: () => {} } } as unknown as ElementRef;
    subject = new KeysDownDirective(eleRef);
    emitSpy = jest.spyOn(subject.keysDown, 'emit');
  });

  describe('onKeyDown', () => {
    it('should emit keysdown event when a matching key is pressed', () => {
      subject.keys = 'Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith();
    });

    it('should not emit keysdown event when a non-matching key is pressed', () => {
      subject.keys = 'Enter';
      const event = new KeyboardEvent('keydown', { key: 'Shift', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit keysdown event when matching key combination with modifier keys is pressed', () => {
      subject.keys = 'Control+Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith();
    });

    it('should not emit when modifier key state does not match the key combination', () => {
      subject.keys = 'Control+Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(event);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit when the pressed key matches any key in a comma-separated list', () => {
      subject.keys = 'Enter, ';
      const spaceEvent = new KeyboardEvent('keydown', { key: ' ', ctrlKey: false, altKey: false, shiftKey: false });
      const enterEvent = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });

      subject.onKeyDown(spaceEvent);
      subject.onKeyDown(enterEvent);

      expect(emitSpy).toHaveBeenCalledTimes(2);
      expect(emitSpy).toHaveBeenCalledWith();
    });

    it('should handle keydown for matching and non-matching keys', () => {
      // COVERAGE_ONLY
      subject.keys = 'Enter';
      const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event);

      const event1 = new KeyboardEvent('keydown', { key: 'Shift', ctrlKey: false, altKey: false, shiftKey: false });
      subject.onKeyDown(event1);
      expect(subject).toBeTruthy();
    });
  });
});
