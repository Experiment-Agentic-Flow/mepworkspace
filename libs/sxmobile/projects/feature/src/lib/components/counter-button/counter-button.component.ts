import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: 'mep-counter-button',
  templateUrl: './counter-button.component.html',
  styleUrl: './counter-button.component.scss',
})
export class CounterButtonComponent {

  @Input() counter: number = 1;
  @Output() counterChange: EventEmitter<number> = new EventEmitter<number>();

  increment() {
    this.counter++;
    this.counterChange.emit(this.counter);
  }

  decrement() {
    if (this.counter < 2) return;
    this.counter--;
    this.counterChange.emit(this.counter);
  }
}
