import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Project } from '@hcworkspace/fabui-design/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui-design/shared/data-access';
import {
  ProjectInfoBoxComponent,
  ProjectStatsGridComponent,
  ProjectDetailsSectionComponent,
  ProjectTagsSectionComponent,
  ProjectMetadataSectionComponent,
} from './sections';

@Component({
  selector: 'fabui-project-details-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    ProjectInfoBoxComponent,
    ProjectStatsGridComponent,
    ProjectDetailsSectionComponent,
    ProjectTagsSectionComponent,
    ProjectMetadataSectionComponent,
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

  locationOptions: { value: string; label: string }[] = [];

  constructor(sharedFacade: DataAccessFacade) {
    sharedFacade.locationRegionPicklist$.pipe(takeUntilDestroyed()).subscribe((regions) => {
      this.locationOptions = [...regions.map((item) => ({ value: item.key, label: item.value }))];
    });
  }
}
