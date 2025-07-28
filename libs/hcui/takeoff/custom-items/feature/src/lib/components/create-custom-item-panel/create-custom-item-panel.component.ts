import { Component, inject, Input, OnInit, Signal } from '@angular/core';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../custom-items-flags';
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
  private featureFlagsApi = inject(FeatureFlagsApi);
  private customItemsPanelFacade = inject(CreateCustomItemPanelFacade);

  readonly hasTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  currency: Signal<string>;
  editAssemblyFF = false;

  constructor() {}

  ngOnInit() {
    this.currency = this.estimatesApi.currency;
  }

  onTakeoffCommitted(annotationGroups: AnnotationGroup[] | null) {
    this.customItemsPanelFacade.takeoffCommitted(annotationGroups);
  }
}
