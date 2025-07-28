import { Component, inject, Input, OnInit, Signal } from '@angular/core';
import { CustomItemsTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../custom-items-flags';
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
  private featureFlagsApi = inject(FeatureFlagsApi);
  private customItemsTakeoffPanelFacade = inject(CustomItemsTakeoffPanelFacade);

  @Input() isAutoFittingsEnabled = false;
  currency = this.estimatesApi.currency;

  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  onTakeoffCommitted(annotationGroups: AnnotationGroup[] | null) {
    this.customItemsTakeoffPanelFacade.takeoffCommitted(annotationGroups);
  }
}
