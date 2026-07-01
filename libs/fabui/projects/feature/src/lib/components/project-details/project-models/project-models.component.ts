import { Component, input, output, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton, ModusWcIcon, ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-project-models',
  standalone: true,
  imports: [ProjectModelsListComponent, FabuiLayoutComponent, ModusWcButton, ModusWcIcon, ModusWcBadge],
  templateUrl: './project-models.component.html',
  styleUrl: './project-models.component.scss',
})
export class ProjectModelsComponent {
  private readonly router = inject(Router);
  readonly projectId = input<string | null>(null);

  protected readonly modelCounts = signal<{ fabrication: number; other: number; total: number }>({ fabrication: 0, other: 0, total: 0 });
  protected readonly modelCountsLabel = computed(() => {
    const { fabrication, other, total } = this.modelCounts();
    //return total > 0 ? `${fabrication} / ${total}` : '0';
    return total > 0 ? `${total}` : '0';
  });

  onModelSelected(model: IModel): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.router.navigate(['/projects', projectId, 'viewer-3d'], {
      queryParams: { modelId: model.id, returnUrl: '/projects/' + projectId },
      queryParamsHandling: 'replace',
    });
  }

  onModelCountsChange(counts: { fabrication: number; other: number; total: number }): void {
    this.modelCounts.set(counts);
  }

  navigate3DViewer(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.router.navigate(['/projects', projectId, 'viewer-3d'], {
      queryParams: { returnUrl: '/projects/' + projectId },
      queryParamsHandling: 'replace',
    });
  }

  fetch3DModels(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    //--- logic to fetch 3D models for the project ---
  }
}
