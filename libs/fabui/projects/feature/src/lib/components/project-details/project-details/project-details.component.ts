import { CommonModule } from '@angular/common';
import { Component, inject, input, output, computed, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterModule, UrlTree } from '@angular/router';
import { Project } from '@hcworkspace/fabui/projects/models';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcIcon, ModusWcSkeleton, ModusWcTabs } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { buildReturnUrlLink } from '../../../return-url.helper';
import { featureScopeFactory } from '../../../transloco.scope';
import { WorkPackagesTabComponent } from './work-packages-tab.component/work-packages-tab.component';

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
    FabuiLayoutComponent,
    ProjectModelsListComponent,
    WorkPackagesTabComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-details.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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

  //--- Once the work-packages tab is activated for the first time, keep the grid mounted
  //--- so it doesn't re-initialize inside a hidden container on subsequent tab switches.
  private readonly _workPackagesTabSeen = signal(false);
  protected readonly workPackagesTabSeen = this._workPackagesTabSeen.asReadonly();

  constructor() {
    effect(() => {
      if (this.activeTabIndex() === 1) {
        this._workPackagesTabSeen.set(true);
      }
    });
  }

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
}
