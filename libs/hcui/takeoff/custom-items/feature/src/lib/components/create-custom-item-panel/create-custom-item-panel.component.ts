import { Component, inject, Input, OnInit, Signal } from '@angular/core';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
  providers: [CreateCustomItemPanelFacade],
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

  onTakeoffCommitted(annotationGroups: AnnotationGroup[]) {
    this.customItemsPanelFacade.takeoffCommitted(annotationGroups);
  }
}
