import { Component, computed, input, inject, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-project-list-stats',
  standalone: true,
  imports: [RouterModule, TranslocoModule, ModusWcIcon],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-list-stats.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-list-stats.component.scss'],
})
export class ProjectListStatsComponent {
  private readonly projectsFacade = inject(ProjectsFacade);

  private readonly totalProjectCount = toSignal(this.projectsFacade.totalProjectCount$, { initialValue: 0 });
  private readonly totalAssembliesCount = toSignal(this.projectsFacade.totalAssembliesCount$, { initialValue: 0 });
  private readonly totalActiveProjects = toSignal(this.projectsFacade.totalActiveProjects$, { initialValue: 0 });
  private readonly totalAvgCompletion = toSignal(this.projectsFacade.totalAvgCompletion$, { initialValue: 0 });

  //--- Allow parent component to optionally provide the stats data, otherwise derive from facade
  readonly projectListStatsInput = input<ProjectListStatsValue | null>(null);

  readonly ProjectListStats = computed(
    () =>
      this.projectListStatsInput() ?? {
        totalProjectCount: {
          label: 'Total Projects',
          value: this.totalProjectCount(),
        },
        activeProjects: {
          label: 'Active Projects',
          value: this.totalActiveProjects(),
        },
        totalAssemblies: {
          label: 'Total Assemblies',
          value: this.totalAssembliesCount(),
        },
        avgCompletion: {
          label: 'Avg. Completion',
          value: this.totalAvgCompletion(),
        },
      }
  );
}

type ProjectListStatsValue = {
  totalProjectCount: ProjectListStat;
  totalAssemblies: ProjectListStat;
  activeProjects: ProjectListStat;
  avgCompletion: ProjectListStat;
};

type ProjectListStat = {
  label: string;
  value: number;
};
