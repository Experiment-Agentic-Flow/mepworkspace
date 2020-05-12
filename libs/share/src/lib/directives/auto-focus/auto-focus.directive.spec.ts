import { AutoFocusDirective } from './auto-focus.directive';
import { of } from 'rxjs';
import { NgModel } from '@angular/forms';
import { ElementRef } from '@angular/core';

describe('AutoFocusDirective', () => {
  it('should create an instance', () => {
    const directive = new AutoFocusDirective(
      { nativeElement: { select() {} } },
      <any>{ valueChanges: of({})  });

    expect(directive).toBeTruthy();
  });

  it('should select all text in native element when FIRST model value changes', () => {
    const elementRef: ElementRef = { nativeElement: { select() {} } };
    const ngModel: NgModel = <any>{ valueChanges: of({}) }
    const selectSpy = spyOn(elementRef.nativeElement, 'select');

    const directive = new AutoFocusDirective(elementRef, ngModel);
      
    expect(selectSpy).toHaveBeenCalled();
  });

  it('should NOT select all text in native element after FIRST model value changes', () => {
    const elementRef: ElementRef = { nativeElement: { select() {} } };
    const ngModel: NgModel = <any>{ valueChanges: of({}, {}, {}) }
    const selectSpy = spyOn(elementRef.nativeElement, 'select');

    const directive = new AutoFocusDirective(elementRef, ngModel);
      
    expect(selectSpy).toHaveBeenCalledTimes(1);
  });
});
