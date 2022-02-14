import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ManualAlignStep } from '@hcworkspace/shared/annotations/model';

@Component({
  selector: 'mep-manual-align-toast',
  templateUrl: './manual-align-toast.component.html',
  styleUrls: ['./manual-align-toast.component.scss']
})
export class ManualAlignToastComponent {

  ManualAlignStep: any = ManualAlignStep;

  @Input() manualAlignStep: ManualAlignStep;

  @Input() isNextBtnEnabledStep1: boolean;
  @Input() isNextBtnEnabledStep2: boolean;

  @Output() manualAlignToastCancelled = new EventEmitter();
  @Output() activateStep2 = new EventEmitter();
  @Output() manualAlignmentComplete = new EventEmitter();

  onClickCancel() {
    this.manualAlignToastCancelled.emit();
  }

  onActivateStep2() {
    this.activateStep2.emit();
  }

  onManualAlignmentComplete() {
    this.manualAlignmentComplete.emit();
  }
}
