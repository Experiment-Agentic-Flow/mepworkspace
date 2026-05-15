import { Component, computed, inject, input } from '@angular/core';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-previous-versions',
  templateUrl: './previous-versions.component.html',
  styleUrls: ['./previous-versions.component.scss'],
  standalone: true,
})
export class PreviousVersionsComponent {
  private readonly translocoService = inject(TranslocoService);
  readonly model = input.required<Model3D>();
  private readonly uploadedDateFormatter = getDateFormatter(false, this.translocoService.getActiveLang());

  formatUploadedDate(date: Date | string): string {
    return this.uploadedDateFormatter.formatter(new Date(date));
  }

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
