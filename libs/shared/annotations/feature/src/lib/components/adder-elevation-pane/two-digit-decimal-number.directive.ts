import { Directive, ElementRef, HostListener, Input, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[mepTwoDigitDecimalNumber]'
})
export class TwoDigitDecimalNumberDirective {

  @Input('allowNegativeValues') allowNegativeValues: string;  

  // Allow only positive decimal numbers
  private regex: RegExp = new RegExp(/^\d*[\.|\,]?\d{0,2}$/g);
  
  // Allow key codes for special events. Reflect : 
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];

  constructor(private el: ElementRef) {
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (this.allowNegativeValues === "true"){
      this.regex = new RegExp(/^[-]?\d*[\.|\,]?\d{0,2}$/g);
    }
    // Allow Backspace, tab, end, and home keys
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = this.el.nativeElement.value;
    const position = this.el.nativeElement.selectionStart;
    const next: string = [current.slice(0, position), event.key == 'Decimal' ? '.' : event.key, current.slice(position)].join('');
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }
}