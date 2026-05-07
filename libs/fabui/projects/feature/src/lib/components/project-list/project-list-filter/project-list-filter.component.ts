import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectStatus } from '@hcworkspace/fabui/projects/model';

export type ProjectsFilterValue<T extends string = string> = 'all' | T | T[];

export interface ProjectsFilterState {
  searchTerm: string;
  selectedStatus: ProjectsFilterValue<ProjectStatus>;
  selectedPriority: ProjectsFilterValue;
  selectedProjectType: ProjectsFilterValue;
  selectedDueDate: ProjectsFilterValue;
  selectedAssignedShop: ProjectsFilterValue;
  selectedCompany: ProjectsFilterValue;
  selectedTags: string[];
  sortBy: string;
}

@Component({
  selector: 'fabui-project-list-filter',
  standalone: true,
  imports: [RouterModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-list-filter.component.html',
  styleUrls: ['./project-list-filter.component.scss'],
})
export class ProjectListFilterComponent {}
