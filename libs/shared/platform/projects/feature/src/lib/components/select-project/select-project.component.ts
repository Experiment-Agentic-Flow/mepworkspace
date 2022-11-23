import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { take } from 'rxjs/operators';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'mep-select-project',
  templateUrl: './select-project.component.html',
  styleUrls: ['./select-project.component.scss'],
})
export class SelectProjectComponent implements OnInit {
  private unsubscribe$ = new Subject();
  selectProjectForm: FormGroup;
  activeAccountOptions: { key: string; value: any }[];
  currentActiveAccountOption: string;
  showBusy = false;
  selectedProject: ProjectResponse = undefined;

  constructor(private formBuilder: FormBuilder, private dialogRef: DialogRef, projectsFacade: ProjectsFacade) {
    projectsFacade.selectedProject$.pipe(take(1)).subscribe((project) => (this.selectedProject = project));
  }

  ngOnInit() {
    this.setupSelectProjectForm();
  }

  setupSelectProjectForm() {
    this.selectProjectForm = this.formBuilder.group({
      selectProjectInput: '',
    });
  }

  onSubmitForm() {
    this.dialogRef.close({ projectId: this.selectedProject?.id });
  }

  onCancelForm() {
    this.dialogRef.close(undefined);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
