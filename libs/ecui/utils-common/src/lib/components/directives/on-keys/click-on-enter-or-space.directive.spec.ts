import { ElementRef } from '@angular/core';
import { ClickOnEnterOrSpaceDirective } from './click-on-enter-or-space.directive';

describe('ClickOnEnterOrSpaceDirective', () => {
  describe('component creation', () => {
    it('should create an instance', () => { // COVERAGE_ONLY
      const eleRef: ElementRef = { nativeElement: {} } as ElementRef;
      const subject = new ClickOnEnterOrSpaceDirective(eleRef);
      expect(subject).toBeTruthy();
    });
  });
});
