import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { DialogRef } from '@ngneat/dialog';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-send-to-procurement',
  templateUrl: './send-to-procurement.component.html',
  styleUrls: ['./send-to-procurement.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SendToProcurementComponent implements OnInit {
  selectProjectForm: FormGroup;
  selectedProject: Project;
  currentProject: Project;

  constructor(
    private projectsFacade: ProjectsFacade,
    private formBuilder: FormBuilder,
    private dialogRef: DialogRef
  ) {}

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
