import { AutoSelectDirective } from './auto-select.directive';
import { EMPTY, of } from 'rxjs';
import { NgModel } from '@angular/forms';
import { ElementRef, SimpleChanges } from '@angular/core';

describe('AutoSelectDirective', () => {
  it('should create an instance', () => {
    const directive = new AutoSelectDirective({ nativeElement: { select() {} } }, <any>{ valueChanges: of({}) });

    expect(directive).toBeTruthy();
  });

  it('should select all text in native element when FIRST model value changes', () => {
    const elementRef: ElementRef = { nativeElement: { select() {} } };
    const ngModel: NgModel = <any>{ valueChanges: of({}) };
    const selectSpy = jest.spyOn(elementRef.nativeElement, 'select');

    const directive = new AutoSelectDirective(elementRef, ngModel);

    expect(selectSpy).toHaveBeenCalled();
  });

  it('should NOT select all text in native element after FIRST model value changes', () => {
    const elementRef: ElementRef = { nativeElement: { select() {} } };
    const ngModel: NgModel = <any>{ valueChanges: of({}, {}, {}) };
    const selectSpy = jest.spyOn(elementRef.nativeElement, 'select');

    const directive = new AutoSelectDirective(elementRef, ngModel);

    expect(selectSpy).toHaveBeenCalledTimes(1);
  });

  it('should select when autoSelect input is true', () => {
    const elementRef: ElementRef = { nativeElement: { select() {} } };
    const ngModel: NgModel = <any>{ valueChanges: EMPTY };
    const selectSpy = jest.spyOn(elementRef.nativeElement, 'select');

    const changes: SimpleChanges = <any>{
      autoSelect: {
        currentValue: true,
      },
    };

    const directive = new AutoSelectDirective(elementRef, ngModel);

    directive.ngOnChanges(changes);

    expect(selectSpy).toHaveBeenCalledTimes(1);
  });

  it('should NOT select when autoSelect input is false', () => {
    const elementRef: ElementRef = { nativeElement: { select() {} } };
    const ngModel: NgModel = <any>{ valueChanges: EMPTY };
    const selectSpy = jest.spyOn(elementRef.nativeElement, 'select');

    const changes: SimpleChanges = <any>{
      autoSelect: {
        currentValue: false,
      },
    };

    const directive = new AutoSelectDirective(elementRef, ngModel);

    directive.ngOnChanges(changes);

    expect(selectSpy).not.toHaveBeenCalled();
  });
});
