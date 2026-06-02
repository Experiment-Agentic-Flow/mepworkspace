import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { Project } from '@hcworkspace/fabui/projects/model';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-project-summary',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcIcon, FabuiLayoutComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-summary.component.html',
  styleUrls: ['./project-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSummaryComponent {
  readonly project = input<Project | null>(null);
  readonly loading = input<boolean>(false);
  readonly error = input<unknown | null>(null);
  readonly totalWorkPackages = input<number>(0);
  readonly completedWorkPackages = input<number>(0);
  readonly activeWorkPackages = input<number>(0);

  protected readonly progressPercentage = computed(() => {
    const total = this.totalWorkPackages();
    const completed = this.completedWorkPackages();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  });
}
