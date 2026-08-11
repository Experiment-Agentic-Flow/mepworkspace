import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { StepperItem, StepperItemStatus } from '@hcworkspace/admin-assist-portal/shared/model';

@Component({
  selector: 'mep-stepper',
  standalone: false,
  templateUrl: './stepper.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent {
  @Input() stepperItems: StepperItem[] = [];
  StepperItemStatus = StepperItemStatus;

  private readonly CHILD_ROW_HEIGHT_PX = 27;
  private readonly CHILD_ROW_CENTER_PX = 14.5;

  get progressOffset(): number {
    return 100 / ((this.stepperItems.length - 1) * 2);
  }

  showChildren(step: StepperItem): boolean {
    return (
      !!step.children &&
      step.children.length > 0 &&
      (step.status === StepperItemStatus.Current || step.status === StepperItemStatus.OnHold)
    );
  }

  calculateProgressWidth(): number {
    const endIndex = this.resolveProgressEndIndex(this.stepperItems);
    return endIndex === -1 ? 0 : this.stepPct(endIndex) - this.progressOffset;
  }

  getPendingLineSegment(): { left: number; width: number } | null {
    const seg = this.coloredSegment(
      this.stepperItems,
      StepperItemStatus.Pending,
      (i) => this.stepPct(i),
      this.progressOffset
    );
    return seg ? { left: seg.start, width: seg.size } : null;
  }

  getOnHoldLineSegment(): { left: number; width: number } | null {
    const seg = this.coloredSegment(
      this.stepperItems,
      StepperItemStatus.OnHold,
      (i) => this.stepPct(i),
      this.progressOffset
    );
    return seg ? { left: seg.start, width: seg.size } : null;
  }

  calculateChildProgressHeight(step: StepperItem): number {
    const children = step.children ?? [];
    if (children.length === 0) return 0;
    const endIndex = this.resolveProgressEndIndex(children);
    return endIndex === -1 ? 0 : this.childStepCenterPx(endIndex);
  }

  getChildPendingLineSegment(step: StepperItem): { top: number; height: number } | null {
    const children = step.children ?? [];
    const seg = this.coloredSegment(children, StepperItemStatus.Pending, (i) => this.childStepCenterPx(i), 0);
    return seg ? { top: seg.start, height: seg.size } : null;
  }

  getChildOnHoldLineSegment(step: StepperItem): { top: number; height: number } | null {
    const children = step.children ?? [];
    const seg = this.coloredSegment(children, StepperItemStatus.OnHold, (i) => this.childStepCenterPx(i), 0);
    return seg ? { top: seg.start, height: seg.size } : null;
  }

  private coloredSegment(
    items: StepperItem[],
    status: StepperItemStatus,
    posFn: (index: number) => number,
    defaultStart: number
  ): { start: number; size: number } | null {
    const targetIndex = items.findIndex((s) => s.status === status);
    if (targetIndex === -1) return null;

    const fromIndex = this.resolveFromIndex(targetIndex, items);
    const start = fromIndex === -1 ? defaultStart : posFn(fromIndex);
    return { start, size: posFn(targetIndex) - start };
  }

  private resolveFromIndex(targetIndex: number, items: StepperItem[]): number {
    const currentIdx = items.findIndex((s) => s.status === StepperItemStatus.Current);
    if (currentIdx !== -1 && currentIdx < targetIndex) return currentIdx;
    return this.lastCompletedIndex(targetIndex, items);
  }

  private resolveProgressEndIndex(items: StepperItem[]): number {
    const currentIdx = items.findIndex((s) => s.status === StepperItemStatus.Current);
    if (currentIdx !== -1) return currentIdx;
    return this.lastCompletedIndex(items.length, items);
  }

  private lastCompletedIndex(targetIndex: number, items = this.stepperItems): number {
    for (let i = targetIndex - 1; i >= 0; i--) {
      if (items[i].status === StepperItemStatus.Completed) return i;
    }
    return -1;
  }

  private stepPct(index: number): number {
    const offset = this.progressOffset;
    return offset + (index / (this.stepperItems.length - 1)) * (100 - offset * 2);
  }

  private childStepCenterPx(index: number): number {
    return this.CHILD_ROW_CENTER_PX + index * this.CHILD_ROW_HEIGHT_PX;
  }
}
