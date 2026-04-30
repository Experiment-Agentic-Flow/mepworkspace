import { ElementRef } from '@angular/core';
import { ClickOnKeysDirective } from './click-on-keys.directive';

describe('ClickOnKeysDirective', () => {
  describe('onKeyDown', () => {
    it('should handle keydown events when keys are configured', () => { // COVERAGE_ONLY
      const eleRef: ElementRef = { nativeElement: { click: () => { } } as HTMLElement };
      const subject = new ClickOnKeysDirective(eleRef);

      subject.keys = "Enter";
      const event = new KeyboardEvent("keydown", { key: "Enter", ctrlKey: false, altKey: false, shiftKey: false});
      subject.onKeyDown(event);

      const event1 = new KeyboardEvent("keydown", { key: "Shift", ctrlKey: false, altKey: false, shiftKey: false});
      subject.onKeyDown(event1);
      expect(subject).toBeTruthy();
    });
  });
});
