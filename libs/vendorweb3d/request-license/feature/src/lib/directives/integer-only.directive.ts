import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';
import { INTEGER_ONLY_PATTERN } from '@hcworkspace/vendorweb3d/request-license/model';

@Directive({
  selector: '[mepIntegerOnly]',
  standalone: false,
})
export class IntegerOnlyDirective {
  constructor(private readonly ngControl: NgControl) {}

  @HostListener('input', ['$event'])
  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = Number(input.value.replace(INTEGER_ONLY_PATTERN, ''));

    if (!value) {
      value = 0;
    }
    this.ngControl.control?.setValue(value);
  }
}
