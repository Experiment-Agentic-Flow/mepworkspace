import { Component, Input } from "@angular/core";
import { Step } from "./step.model";

@Component({
  selector: 'mep-stepper',
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent {

  @Input() steps: Step[];

  changeActive(num: number) {
    this.steps.forEach(step => {
      step.active = step.num === num;
    });
  }

}
