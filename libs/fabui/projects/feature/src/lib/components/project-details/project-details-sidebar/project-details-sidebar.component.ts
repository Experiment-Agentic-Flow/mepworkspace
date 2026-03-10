/*
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Project } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { LabelBadgeComponent, ProjectTagBadgeComponent } from '@hcworkspace/fabui/shared/feature';
import { formatDateShortMonth, getProjectAddress } from '@hcworkspace/fabui/shared/util';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'fabui-project-details-sidebar',
  standalone: true,
  imports: [CommonModule, LabelBadgeComponent, ProjectTagBadgeComponent, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-details-sidebar.component.html',
  styleUrls: ['./project-details-sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsSidebarComponent {
  // Inputs
  project = input.required<Project>();
  totalModels = input.required<number>();
  totalWorkPackages = input.required<number>();
  completedWorkPackages = input.required<number>();
  activeWorkPackages = input.required<number>();
  progressPercentage = input.required<number>();
  teamMembers = input.required<number>();
  projectManager = input.required<string>();
  foreman = input.required<string>();
  priority = input.required<string>();
  projectTags = input.required<string[]>();
  createdDate = input.required<string>();
  lastModifiedDate = input.required<string>();

  // Computed
  showPriorityBadge = computed(() => this.priority() !== 'medium');

  locationOptions: { value: string; label: string }[] = [];

  private readonly translocoService = inject(TranslocoService);

  constructor(sharedFacade: DataAccessFacade) {
    sharedFacade.locationRegionPicklist$.pipe(takeUntilDestroyed()).subscribe((regions) => {
      this.locationOptions = [...regions.map((item) => ({ value: item.key, label: item.value }))];
    });
  }

  // Methods
  getPriorityColor(): 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary' {
    const prio = this.priority();
    if (prio === 'critical' || prio === 'high') {
      return 'danger';
    } else if (prio === 'low') {
      return 'tertiary';
    } else {
      return 'warning';
    }
  }

  formatDate(date: string | Date): string {
    return formatDateShortMonth(date, (key: string) => this.translocoService.translate(key));
  }

  getProjectAddress(): string {
    return getProjectAddress(this.project(), (key: string) => this.translocoService.translate(key));
  }
}
*/