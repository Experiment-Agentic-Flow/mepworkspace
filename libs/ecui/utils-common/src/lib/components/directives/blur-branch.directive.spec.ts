import { ElementRef } from '@angular/core';
import { BlurBranchDirective } from './blur-branch.directive';

describe('BlurBranchDirective', () => {
  let eleRef: ElementRef;
  let subject: BlurBranchDirective;

  beforeEach(() => {
    jest.resetAllMocks();
    eleRef = { nativeElement: { contains: jest.fn() } };
    subject = new BlurBranchDirective(eleRef);
  });

  describe('onFocusOut', () => {
    it('should emit blurbranch event when focus moves outside the host element', () => {
      (eleRef.nativeElement.contains as jest.Mock).mockReturnValue(null);
      const emitSpy = jest.spyOn(subject.blurbranchEvent, 'emit');

      subject.onFocusOut({ relatedTarget: document.createElement('div') } as FocusEvent);

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should not emit blurbranch event when focus moves to a child element within the host', () => {
      (eleRef.nativeElement.contains as jest.Mock).mockReturnValue(true);
      const emitSpy = jest.spyOn(subject.blurbranchEvent, 'emit');

      subject.onFocusOut({ relatedTarget: document.createElement('div') } as FocusEvent);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should call contains with the relatedTarget from the focus event', () => {
      const relatedTarget = document.createElement('span');
      (eleRef.nativeElement.contains as jest.Mock).mockReturnValue(false);

      subject.onFocusOut({ relatedTarget } as FocusEvent);

      expect(eleRef.nativeElement.contains).toHaveBeenCalledWith(relatedTarget);
    });
  });
});
