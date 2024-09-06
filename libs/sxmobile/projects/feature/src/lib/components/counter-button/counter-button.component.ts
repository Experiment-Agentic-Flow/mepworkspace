import { Component, EventEmitter, Input, Output } from "@angular/core";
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

  increment() {
    this.config.counter = this.config.counter + this.config.step;
    this.counterChange.emit(this.config.counter);
  }

  decrement() {
    if (this.config.counter === 0) return;
    this.config.counter = this.config.counter - this.config.step;
    this.counterChange.emit(this.config.counter);
  }
}
