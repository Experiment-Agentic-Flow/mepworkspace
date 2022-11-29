import { AutoFocusDirective } from './auto-focus.directive';
import { ElementRef, SimpleChanges } from '@angular/core';

describe('AutofocusDirective', () => {
  it('should create an instance', () => {
    const directive = new AutoFocusDirective({ nativeElement: { focus() {} } });

    expect(directive).toBeTruthy();
  });

  it('should focus when autoFocus input is true', () => {
    const elementRef: ElementRef = { nativeElement: { focus() {} } };
    const focusSpy = spyOn(elementRef.nativeElement, 'focus');

    const changes: SimpleChanges = <any>{
      autoFocus: {
        currentValue: true,
      },
    };

    const directive = new AutoFocusDirective(elementRef);

    directive.ngOnChanges(changes);

    expect(focusSpy).toHaveBeenCalled();
  });

  it('should NOT focus when autoFocus input is false', () => {
    const elementRef: ElementRef = { nativeElement: { focus() {} } };
    const focusSpy = spyOn(elementRef.nativeElement, 'focus');

    const changes: SimpleChanges = <any>{
      autoFocus: {
        currentValue: false,
      },
    };

    const directive = new AutoFocusDirective(elementRef);

    directive.ngOnChanges(changes);

    expect(focusSpy).not.toHaveBeenCalled();
  });
});
