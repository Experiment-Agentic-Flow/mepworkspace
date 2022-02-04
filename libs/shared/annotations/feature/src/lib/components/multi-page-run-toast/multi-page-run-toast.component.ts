import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Scale } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-multi-page-run-toast',
  templateUrl: './multi-page-run-toast.component.html'
})
export class MultiPageRunToastComponent {
  selectedScaleId: string;
  @Input() isShown: boolean;
  @Input() isDrawingSelected: boolean;
  @Input() set selectedScale(scale: Scale) {
    this.selectedScaleId = scale?.id || '';
  }
  @Output() multiPageRunCancelled = new EventEmitter();

  onToastClosed() {
    this.cancelToast();
  }

  private cancelToast() {
    this.multiPageRunCancelled.emit();
  }
}