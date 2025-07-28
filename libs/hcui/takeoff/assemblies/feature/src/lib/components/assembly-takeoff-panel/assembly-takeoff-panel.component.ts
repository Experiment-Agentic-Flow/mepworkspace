import { Component, Input, OnDestroy, OnInit, Signal } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Subject } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../assemblies-flags';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
  providers: [AssemblyFacade],
  standalone: false,
})
export class AssemblyTakeoffPanelComponent implements OnInit, OnDestroy {

  @Input() assemblyCategory: AssemblyCategory;
  
  isDestroyed$ = new Subject<void>();
  currency: Signal<string>;
  isAssemblyItemSearchVisible = false;
  assemblyTakeoffPanelStorageKey = 'assembly-takeoff-panel';

  readonly isTruEst_DEV_ImproveWBS_TakeoffPanel: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveWBS_TakeoffPanel
  );

  constructor(
    private estimatesApi: EstimatesApi,
    private assemblyFacade: AssemblyFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  ngOnInit() {
    this.currency = this.estimatesApi.currency;
  }

  onTakeoffCommitted(annotationGroups?: AnnotationGroup[] | null) {
    this.assemblyFacade.takeoffCommitted(annotationGroups ?? null);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
