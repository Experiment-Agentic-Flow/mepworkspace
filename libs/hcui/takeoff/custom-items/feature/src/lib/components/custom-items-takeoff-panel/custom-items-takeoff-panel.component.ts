import { Component, inject, Input } from '@angular/core';
import { CustomItemsTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
  providers: [CustomItemsTakeoffPanelFacade],
  standalone: false,
})
export class CustomItemsTakeoffPanelComponent {
  private estimatesApi = inject(EstimatesApi);
  private customItemsTakeoffPanelFacade = inject(CustomItemsTakeoffPanelFacade);

  @Input() isAutoFittingsEnabled = false;
  currency = this.estimatesApi.currency;

  onTakeoffCommitted(annotationGroups: AnnotationGroup[]) {
    this.customItemsTakeoffPanelFacade.takeoffCommitted(annotationGroups);
  }
}
