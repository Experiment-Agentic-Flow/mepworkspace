import { ElementRef } from '@angular/core';
import { BlurBranchDirective } from './blur-branch.directive';

describe('BlurBranchDirective', () => {
  it('should create an instance with focusout', () => {
    let eleRef: ElementRef = { nativeElement: { contains: () => true } };
    let subject = new BlurBranchDirective(eleRef);
    subject.onFocusOut({ relatedTarget: undefined } as FocusEvent);

    eleRef = { nativeElement: { contains: () => null } };
    subject = new BlurBranchDirective(eleRef);
    const spyEmit = jest.spyOn(subject.blurbranchEvent, 'emit');
    subject.onFocusOut({ relatedTarget: undefined } as FocusEvent);

    expect(spyEmit).toHaveBeenCalled();
  });
});
