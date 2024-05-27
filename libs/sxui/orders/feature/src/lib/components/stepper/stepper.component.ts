import { Component, Input } from "@angular/core";

@Component({
  selector: 'mep-stepper',
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent {

  @Input() steps: any;

  changeActive(num: boolean) {
    this.steps.forEach(step => {
      step.active = step.num === num;
    });
  }

}
