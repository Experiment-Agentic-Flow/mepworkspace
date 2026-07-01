import { Component, Input } from '@angular/core';
import { StepperItem } from '../../models/stepper-item.model';
import { StepperItemStatus } from '../../enums/stepper-item-status.enum';

@Component({
  selector: 'mep-stepper',
  standalone: false,
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss']
})
export class StepperComponent {
  @Input() stepperItems: StepperItem[] = [];

  completedStatus = StepperItemStatus.Completed;
  currentStatus = StepperItemStatus.Current;
  pendingStatus = StepperItemStatus.Pending;
  todoStatus = StepperItemStatus.ToDo;
  onHoldStatus = StepperItemStatus.OnHold;

  get progressOffset(): number {
    return 100 / ((this.stepperItems.length - 1) * 2);
  }

  hasChildren(step: StepperItem): boolean {
    return !!step.children && step.children.length > 0;
  }

  calculateProgressWidth(): number {
    const offset = this.progressOffset;
    const usableWidth = 100 - offset * 2;
    const currentIndex = this.stepperItems.findIndex(s => s.status === this.currentStatus);

    if (currentIndex === -1) {
      const allCompleted = this.stepperItems.every(s => s.status === this.completedStatus);

      return allCompleted ? usableWidth : 0;
    }

    return (currentIndex / (this.stepperItems.length - 1)) * usableWidth;
  }
}