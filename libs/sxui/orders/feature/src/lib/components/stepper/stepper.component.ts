import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Step } from './step.model';

@Component({
  selector: 'mep-stepper',
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
  standalone: false,
})
export class StepperComponent {
  @Input() steps: Step[];
  @Input() titleId: string;
  @Output() selectedStep = new EventEmitter<number>();

  changeActive(num: number) {
    this.steps.forEach((step) => {
      if (step.num === num) {
        step.active = true;
        this.selectedStep.emit(step.num);
      } else {
        step.active = false;
      }
    });
  }
}
