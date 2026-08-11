import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Component({
  selector: 'mep-add-image-without-connect',
  templateUrl: './add-image-without-connect.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddImageWithoutConnectComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter();
  isEstimateLinkedToProject$ = this.estimatesFacade.isEstimateLinkedToProject$;

  constructor(private estimatesFacade: EstimatesFacade) {}

  onClose() {
    this.close.emit();
  }
}
