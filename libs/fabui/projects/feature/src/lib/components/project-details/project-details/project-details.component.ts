import { CommonModule } from '@angular/common';
import { Component, inject, input, output, computed, signal } from '@angular/core';
import { Router, RouterModule, UrlTree } from '@angular/router';
import { Project } from '@hcworkspace/fabui/projects/models';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ProjectModelsComponent } from '../project-models/project-models.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcIcon, ModusWcSkeleton, ModusWcTabs, ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { buildReturnUrlLink } from '../../../return-url.helper';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    RouterModule,
    ModusWcIcon,
    ModusWcButton,
    ModusWcSkeleton,
    ModusWcTabs,
    ModusWcBadge,
    FabuiLayoutComponent,
    ProjectModelsComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent {
  private readonly router = inject(Router);

  readonly projectId = input<string | null>(null);
  readonly project = input<Project | null>(null);
  readonly loading = input<boolean>(false);
  readonly error = input<unknown | null>(null);
  readonly returnUrl = input<string | null>(null);
  readonly totalWorkPackages = input<number>(0);
  readonly completedWorkPackages = input<number>(0);
  readonly activeWorkPackages = input<number>(0);
  readonly activeTabIndex = input<number>(0);
  readonly tabIndexChange = output<number>();
  protected readonly modelCounts = signal<{ ingested: number; total: number }>({ ingested: 0, total: 0 });
  protected readonly modelCountsLabel = computed(() => {
    const { ingested, total } = this.modelCounts();
    return total > 0 ? `${ingested} / ${total}` : '0';
  });
  protected readonly progressPercentage = computed(() => {
    const total = this.totalWorkPackages();
    const completed = this.completedWorkPackages();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  });

  backLink(): UrlTree | string[] {
    return buildReturnUrlLink(this.router, this.returnUrl());
  }

  navigateBack(): void {
    const link = this.backLink();
    if (link instanceof UrlTree) {
      this.router.navigateByUrl(link);
      return;
    }
    this.router.navigate(link);
  }

  navigateEdit(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.router.navigate(['/projects', projectId, 'editor'], {
      queryParams: { tab: 'basics', returnUrl: '/projects/' + projectId },
      queryParamsHandling: 'merge',
    });
  }

  onTabChange(event: CustomEvent): void {
    const selectedTabIndex = event.detail.newTab;
    this.tabIndexChange.emit(selectedTabIndex);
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

  onModelCountsChange(counts: { ingested: number; total: number }): void {
    this.modelCounts.set(counts);
  }

  fetch3DModels(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    //--- logic to fetch 3D models for the project ---
  }
}
