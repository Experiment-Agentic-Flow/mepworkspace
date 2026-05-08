import { Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-previous-versions',
  templateUrl: './previous-versions.component.html',
  styleUrls: ['./previous-versions.component.scss'],
  standalone: true,
  imports: [TranslocoDirective, DatePipe],
})
export class PreviousVersionsComponent {
  readonly model = input.required<Model3D>();

  readonly previousVersions = computed(() => {
    const current = this.model();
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
