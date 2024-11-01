import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[integerOnly]',
})
export class IntegerOnlyDirective {
  constructor(private ngControl: NgControl) {}

  @HostListener('input', ['$event'])
  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = Number(input.value.replace(/[^0-9]/g, ''));

    if (!value) {
      value = 0;
    }
    this.ngControl.control?.setValue(value);
  }
}
