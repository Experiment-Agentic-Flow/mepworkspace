import { ElementRef } from '@angular/core';

describe('MouseEventExtensions', () => {
  it('relativeTo() success', () => {
    const subject = new MouseEvent('relativeTo', { clientX: 10, clientY: 10 });
    const eleRef: ElementRef = { nativeElement: {} };
    expect(subject.relativeTo(eleRef.nativeElement)).toBeDefined();
  });
});
