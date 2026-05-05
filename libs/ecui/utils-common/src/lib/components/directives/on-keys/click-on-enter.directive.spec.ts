import { ElementRef } from '@angular/core';
import { ClickOnEnterDirective } from './click-on-enter.directive';

describe('ClickOnEnterDirective', () => {
  describe('component creation', () => {
    it('should create an instance', () => { // COVERAGE_ONLY
      const eleRef: ElementRef = { nativeElement: {} };
      const subject = new ClickOnEnterDirective(eleRef);
      expect(subject).toBeTruthy();
    });
  });
});
