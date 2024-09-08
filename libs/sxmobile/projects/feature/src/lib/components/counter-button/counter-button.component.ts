import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { QuantityUom } from "@hcworkspace/sxmobile/projects/model";

@Component({
  selector: 'mep-counter-button',
  templateUrl: './counter-button.component.html',
  styleUrl: './counter-button.component.scss',
})
export class CounterButtonComponent {

  @Input() config: {counter: number;uom: string;step: number} = {
    counter: 0,
    uom: QuantityUom.EA,
    step: 100
  };
  @Output() counterChange: EventEmitter<number> = new EventEmitter<number>();
  @ViewChild('counterInput') counterInput!: ElementRef;
  isEditing: boolean = false;

  increment() {
    this.config.counter = this.config.counter + this.config.step;
    this.counterChange.emit(this.config.counter);
  }

  decrement() {
    this.config.counter = this.config.counter - this.config.step;
    if (this.config.counter < 1) this.config.counter = 0;
    this.counterChange.emit(this.config.counter);
  }

  toggleEdit() {
    this.isEditing = true;
    setTimeout(() => {
      this.counterInput.nativeElement.focus();
      this.counterInput.nativeElement.select();
    });
  }

  onCounterInputChange(event) {
    const value = +event.target.value;
    this.config.counter = isNaN(value) ? this.config.counter : value;
    this.isEditing = false;
    this.counterChange.emit(this.config.counter);
  }

  onBlurOrEnter(event) {
    if (event.type === 'blur' || (event.type === 'keydown' && event.key === 'Enter')) {
      this.onCounterInputChange(event);
    }
  }

  validateInput(event) {
    const inputValue = event.target.value;
    if (!/^\d*$/.test(inputValue)) {
      event.target.value = inputValue.replace(/[^0-9]/g, '');
    }
  }
}
