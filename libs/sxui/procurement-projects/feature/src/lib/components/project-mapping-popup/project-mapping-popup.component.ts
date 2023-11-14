import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'mep-project-mapping-popup',
  templateUrl: './project-mapping-popup.component.html',
  styleUrls: ['./project-mapping-popup.component.scss'],
})
export class ProjectMappingPopupComponent implements OnDestroy {
  @Input() popupVisible: boolean;
  @Input() bomId: string;
  readonly translationBaseSelector: string = 'procurementProjects.projectDetails.projectMapping';
  showSpinner = false;
  projectMappingForm: FormGroup;
  projectList = [];
  projectDisplayList: string[] = [];

  @Output() closePopup = new EventEmitter();
  @Output() openAddBomPopupTrigger = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private projectFacade: SxuiProjectsFacade) {
  }

  get saveDisabled() {
    return this.projectMappingForm.invalid;
  }

  get assignToProjectControl() {
    return this.projectMappingForm?.get('assignedProject');
  }

  get assignedProjectId() {
    return this.projectList.find((x) => x.name === this.assignToProjectControl?.value)?.id;
  }

  ngOnInit(): void {
    this.setProjectMappingForm();

    this.projectFacade.allUserProjects$.pipe(take(1)).subscribe((projects) => {
      this.projectList = projects;
      this.projectDisplayList = projects.map((x: ProjectResponse) => x.name);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onClose() {
    this.closePopup.emit();
    this.projectMappingForm.reset();
  }

  onSave() {
    if (this.assignedProjectId) {
      this.projectFacade.assignProject(this.bomId, this.assignedProjectId);
      this.onClose();
    }
  }

  setProjectMappingForm() {
    this.projectMappingForm = this.formBuilder.group({
      assignedProject: new FormControl(null, [Validators.required]),
    });
  }
}
