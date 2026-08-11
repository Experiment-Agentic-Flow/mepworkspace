import { Component, Signal, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@jsverse/transloco';
import { FeatureFlags } from '../../../../../models-flags';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-models-container',
  templateUrl: './models-container.component.html',
  styleUrls: ['./models-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ModelsContainerComponent {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  /** When enabled, renders the redesigned models list page instead of the legacy grid. */
  readonly isModelsRedesignEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.LC_3DQTO_ModelsPageRedesign
  );

  readonly modelConversionInProgress = this.modelsFacade.modelConversionInProgress;
  readonly modelConversionProgress = computed(() => this.modelConversionInProgress() !== undefined);
  readonly modelConversionProgressText = computed(() => {
    const progress = this.modelConversionInProgress();
    return this.modelConversionProgress()
      ? this.translocoService.translate(`${featureScopeName}.newModelList.modelConversion.processingModel`) +
          ' - ' +
          progress +
          '%'
      : '';
  });

  constructor(
    private modelsFacade: ModelsFacade,
    private translocoService: TranslocoService
  ) {}
}
