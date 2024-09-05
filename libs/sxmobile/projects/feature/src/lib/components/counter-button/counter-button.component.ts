import { Component, EventEmitter, Input, Output } from "@angular/core";
import { QuantityUom } from "@hcworkspace/sxmobile/projects/model";

@Component({
  selector: 'mep-counter-button',
  templateUrl: './counter-button.component.html',
  styleUrl: './counter-button.component.scss',
})
export class CounterButtonComponent {

  @Input() counter: number;
  @Input() uom: string = QuantityUom.EA;
  @Input() step: number = 100;
  @Output() counterChange: EventEmitter<number> = new EventEmitter<number>();

  increment() {
    this.counter = this.counter + this.step;
    this.counterChange.emit(this.counter);
  }

  decrement() {
    if (this.counter === 0) return;
    this.counter = this.counter - this.step;
    this.counterChange.emit(this.counter);
  }
}
