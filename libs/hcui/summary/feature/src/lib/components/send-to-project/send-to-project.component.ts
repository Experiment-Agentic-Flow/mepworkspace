import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-select-project',
  templateUrl: './send-to-project.component.html',
  styleUrls: ['./send-to-project.component.scss'],
})
export class SendToProjectComponent implements OnInit {
  selectProjectForm: FormGroup;
  selectedProject: ProjectResponse;
  currentProject: ProjectResponse;

  constructor(private projectsFacade: ProjectsFacade, private formBuilder: FormBuilder, private dialogRef: DialogRef) {}

  ngOnInit() {
    this.projectsFacade.selectedProject$.pipe(take(1)).subscribe((project) => {
      this.selectedProject = this.currentProject = project;
    });
    this.setupSelectProjectForm();
  }

  setupSelectProjectForm() {
    this.selectProjectForm = this.formBuilder.group({
      selectProjectInput: '',
    });
  }

  onSelectedProjectChanged(event) {
    this.selectedProject = event;
  }

  onSubmitForm() {
    this.dialogRef.close({ projectId: this.selectedProject?.id });
  }

  onCancelForm() {
    this.dialogRef.close(undefined);
  }
}
