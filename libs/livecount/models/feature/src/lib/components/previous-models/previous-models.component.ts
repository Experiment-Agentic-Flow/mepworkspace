import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-previous-models',
  templateUrl: './previous-models.component.html',
  styleUrls: ['./previous-models.component.scss'],
  standalone: false,
})
export class PreviousModelsComponent {
  private readonly modelsFacade = inject(ModelsFacade);

  readonly activeModelId = input.required<string>();
  
  private readonly models = toSignal(this.modelsFacade.models$, { initialValue: [] });
  
  readonly currentModel = computed(() => {
    return this.models().find((m) => m.id === this.activeModelId());
  });

  readonly previousVersions = computed(() => {
    const current = this.currentModel();
    if (!current) return [];
    
    return current.versions
      .map(version => ({
        ...version,
        modelId: current.id,
        estimateId: current.estimateId,
      }))
      .sort((a, b) => b.versionNumber - a.versionNumber);
  });

  setModelName(version: any, newModelName: string) {
    // TODO: Implement model name update for previous versions
    console.log('Update model name', version, newModelName);
  }

  setModelVersionText(version: any, newVersionText: string) {
    // TODO: Implement version text update for previous versions
    console.log('Update version text', version, newVersionText);
  }
}
