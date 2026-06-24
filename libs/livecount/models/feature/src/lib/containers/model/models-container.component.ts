import { Component, OnDestroy, OnInit, computed } from '@angular/core';
import { ModelsFacade, ModelsOrchestratorFacade } from '@hcworkspace/livecount/models/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-models-container',
  templateUrl: './models-container.component.html',
  styleUrls: ['./models-container.component.scss'],
  standalone: false,
})
export class ModelsContainerComponent implements OnInit, OnDestroy {
  readonly modelConversionInProgress = this.modelsFacade.modelConversionInProgress;
  readonly modelConversionProgress = computed(() => this.modelConversionInProgress() !== undefined);
  readonly modelConversionProgressText = computed(() => {
    const progress = this.modelConversionInProgress();
    return this.modelConversionProgress()
      ? this.translocoService.translate(`${featureScopeName}.newModelList.modelConversion.processingModel`) + ' - ' + progress + '%'
      : '';
  });

  constructor(
    private modelsFacade: ModelsFacade,
    private modelsOrchestratorFacade: ModelsOrchestratorFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.modelsFacade.createDeleteModelsSignalRConnection();
    this.modelsOrchestratorFacade.createHubConnection();
  }

  ngOnDestroy(): void {
    this.modelsFacade.disconnectDeleteModelsSignalR();
    this.modelsOrchestratorFacade.disconnectHubConnection();
  }
}