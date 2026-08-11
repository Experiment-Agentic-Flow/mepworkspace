import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { QuantityUom } from '@hcworkspace/sxmobile/shared/model';
import { CounterConfig } from './counter-config';

@Component({
  selector: 'mep-counter-button',
  templateUrl: './counter-button.component.html',
  styleUrl: './counter-button.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CounterButtonComponent {
  @Input() config: CounterConfig = {
    counter: 0,
    uom: QuantityUom.EA,
    step: 1,
  };
  @Output() counterChange: EventEmitter<number> = new EventEmitter<number>();
  @ViewChild('counterInput', { static: false }) counterInput!: ElementRef<HTMLInputElement>;
  isEditing: boolean = false;

  increment(): void {
    this.config.counter = this.config.counter + this.config.step;
    this.counterChange.emit(this.config.counter);
  }

  decrement(): void {
    this.config.counter = this.config.counter - this.config.step;
    if (this.config.counter < 1) this.config.counter = 0;
    this.counterChange.emit(this.config.counter);
  }

  toggleEdit(): void {
    this.isEditing = true;
    if (this.counterInput) {
      setTimeout(() => {
        const inputElement = this.counterInput.nativeElement;
        inputElement.focus();
        inputElement.select();
      });
    }
  }

  onCounterInputChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const value = +inputElement.value;
    this.config.counter = isNaN(value) ? this.config.counter : value;
    this.isEditing = false;
    this.counterChange.emit(this.config.counter);
  }

  onBlurOrEnter(event: KeyboardEvent | FocusEvent): void {
    if (event.type === 'blur' || (event as KeyboardEvent).key === 'Enter') {
      this.onCounterInputChange(event);
    }
  }

  validateInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;
    if (!/^\d*$/.test(inputValue)) {
      inputElement.value = inputValue.replace(/[^0-9]/g, '');
    }
  }
}
