import { Directive, ElementRef, AfterViewInit, AfterViewChecked } from '@angular/core';
import { NgModel } from '@angular/forms';
import { first } from 'rxjs/operators';
import { DxNumberBoxComponent } from 'devextreme-angular';

@Directive({
  selector: 'input[mepAutoFocus][ngModel], textarea[mepAutoFocus][ngModel]'
})
export class AutoFocusDirective {
  constructor(elementRef: ElementRef, ngModel: NgModel) {
    ngModel.valueChanges.pipe(first()).subscribe(() => elementRef.nativeElement.select());
  }
}
