import { Directive, ElementRef, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgModel } from '@angular/forms';
import { first, take } from 'rxjs/operators';

@Directive({
  selector: 'input[mepAutoSelect][ngModel], textarea[mepAutoSelect][ngModel], [mepAutoSelect]',
  standalone: false,
})
export class AutoSelectDirective implements OnChanges {
  @Input() public autoSelect: boolean = false;

  constructor(
    private elementRef: ElementRef,
    ngModel: NgModel
  ) {
    ngModel.valueChanges.pipe(take(1)).subscribe(() => elementRef.nativeElement.select());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['autoSelect'].currentValue) {
      this.elementRef.nativeElement.select();
    }
  }
}
