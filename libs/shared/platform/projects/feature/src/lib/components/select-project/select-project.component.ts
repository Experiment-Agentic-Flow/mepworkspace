import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-select-project',
  templateUrl: './select-project.component.html',
  styleUrls: ['./select-project.component.scss'],
  standalone: false
})
export class SelectProjectComponent {
  @ViewChild('projectSelector') projectSelector: NgSelectComponent;

  @Input() selectedProject: ProjectResponse;
  @Input() dropdownPosition: string = 'auto';
  @Output() newProjectOptionClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() selectionChanged: EventEmitter<ProjectResponse> = new EventEmitter();
  projects: ProjectResponse[];

  constructor(private projectsFacade: ProjectsFacade) {
    this.projectsFacade.allUserProjects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      projects = cloneDeep(projects);
      this.projects = projects.sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  onSelectionChanged(event) {
    this.selectionChanged.emit(event);
  }

  onCreateNewProjectOptionClicked() {
    this.newProjectOptionClicked.emit();
    this.projectSelector.close();
  }
}
