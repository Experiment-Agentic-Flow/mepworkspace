import { Component, computed, inject, input } from '@angular/core';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-previous-versions',
  templateUrl: './previous-versions.component.html',
  styleUrls: ['./previous-versions.component.scss'],
  imports:[ TranslocoLocaleModule]
})
export class PreviousVersionsComponent {
  private readonly translocoService = inject(TranslocoService);
  readonly model = input.required<Model3D>();
  readonly activeLang = this.translocoService.getActiveLang();

  readonly previousVersions = computed(() => {
    const current = this.model();
    if (!current) return [];

    return current.versions
      .map((version) => ({
        ...version,
        modelId: current.id,
        estimateId: current.estimateId,
      }))
      .sort((a, b) => b.versionNumber - a.versionNumber);
  });
}
