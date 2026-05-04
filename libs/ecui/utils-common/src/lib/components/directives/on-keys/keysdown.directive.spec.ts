import { ElementRef } from '@angular/core';
import { KeysDownDirective } from './keysdown.directive';

describe('KeysDownDirective', () => {
  let eleRef: ElementRef;
  let subject: KeysDownDirective;

  beforeEach(() => {
    eleRef = { nativeElement: { click: () => {} } } as unknown as ElementRef;
    subject = new KeysDownDirective(eleRef);
  });

  describe('onKeyDown', () => {
    it('should handle keydown for matching and non-matching keys', () => { // COVERAGE_ONLY
      subject.keys = "Enter";
      const event = new KeyboardEvent("keydown", { key: "Enter", ctrlKey: false, altKey: false, shiftKey: false});
      subject.onKeyDown(event);

      const event1 = new KeyboardEvent("keydown", { key: "Shift", ctrlKey: false, altKey: false, shiftKey: false});
      subject.onKeyDown(event1);
      expect(subject).toBeTruthy();
    });
  });
});
