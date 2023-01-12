import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { take } from 'rxjs/operators';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import cloneDeep from 'lodash/cloneDeep';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-select-project-option',
  templateUrl: './select-project-option.component.html',
  styleUrls: ['./select-project-option.component.scss'],
})
export class SelectProjectOptionComponent implements OnInit {
  @ViewChild('projectSelector') projectSelector: NgSelectComponent;

  @Input() selectedProject: ProjectResponse;
  @Output() newProjectOptionClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() selectionChanged: EventEmitter<ProjectResponse> = new EventEmitter();
  projects: ProjectResponse[];

  constructor(private projectsFacade: ProjectsFacade) {}

  ngOnInit(): void {
    this.projectsFacade.allUserProjects$.pipe(take(1)).subscribe((projects) => {
      const projectsCopy = cloneDeep(projects);
      this.projects = projectsCopy.sort((a, b) => a.name.localeCompare(b.name));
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
