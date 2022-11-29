import { Directive, ElementRef } from '@angular/core';
import { NgModel } from '@angular/forms';
import { first } from 'rxjs/operators';

@Directive({
  selector: 'input[mepAutoSelect][ngModel], textarea[mepAutoSelect][ngModel]'
})
export class AutoSelectDirective {
  constructor(elementRef: ElementRef, ngModel: NgModel) {
    ngModel.valueChanges.pipe(first()).subscribe(() => elementRef.nativeElement.select());
  }
}
