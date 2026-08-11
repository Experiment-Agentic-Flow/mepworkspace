import { Component, inject, Input, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
  providers: [CreateCustomItemPanelFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateCustomItemPanelComponent implements OnInit {
  @Input() isAutoFittingsEnabled = false;

  private estimatesApi = inject(EstimatesApi);
  private customItemsPanelFacade = inject(CreateCustomItemPanelFacade);

  currency: Signal<string>;
  editAssemblyFF = false;

  ngOnInit() {
    this.currency = this.estimatesApi.currency;
  }

  onTakeoffCommitted() {
    this.customItemsPanelFacade.takeoffCommitted();
  }
}
