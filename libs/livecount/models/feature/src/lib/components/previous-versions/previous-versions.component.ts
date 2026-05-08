import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-previous-versions',
  templateUrl: './previous-versions.component.html',
  styleUrls: ['./previous-versions.component.scss'],
  standalone: true,
  imports: [TranslocoDirective, DatePipe],
})
export class PreviousVersionsComponent {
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
}
