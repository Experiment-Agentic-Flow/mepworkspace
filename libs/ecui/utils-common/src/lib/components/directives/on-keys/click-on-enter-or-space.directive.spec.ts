import { ElementRef } from '@angular/core';
import { ClickOnEnterOrSpaceDirective } from './click-on-enter-or-space.directive';

describe('ClickOnEnterOrSpaceDirective', () => {
  it('should create an instance', () => {
    const eleRef: ElementRef = { nativeElement: {} };
    const subject = new ClickOnEnterOrSpaceDirective(eleRef);
    expect(subject).toBeTruthy();
  });
});
