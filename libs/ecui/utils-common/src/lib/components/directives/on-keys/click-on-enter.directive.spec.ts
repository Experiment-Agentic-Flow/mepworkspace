import { ElementRef } from '@angular/core';
import { ClickOnEnterDirective } from './click-on-enter.directive';

describe('ClickOnEnterDirective', () => {
  it('should create an instance', () => {
    const eleRef: ElementRef = { nativeElement: {} };
    const subject = new ClickOnEnterDirective(eleRef);
    expect(subject).toBeTruthy();
  });
});
