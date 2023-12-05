import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'mep-assign-project-popup',
  templateUrl: './assign-project-popup.component.html',
  styleUrls: ['./assign-project-popup.component.scss'],
})
export class AssignProjectPopupComponent implements OnDestroy {
  @Input() popupVisible: boolean;
  @Input() bomId: string;
  readonly translationBaseSelector: string = 'procurementProjects.projectDetails.assignProjectPopup';
  showSpinner = false;
  assignProjectForm: FormGroup;
  projectList = [];
  projectDisplayList: string[] = [];

  @Output() closePopup = new EventEmitter();
  @Output() createProject = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private projectFacade: SxuiProjectsFacade) {
  }

  get saveDisabled() {
    return this.assignProjectForm.invalid;
  }

  get assignToProjectControl() {
    return this.assignProjectForm?.get('assignedProject');
  }

  get assignedProjectId() {
    return this.projectList.find((x) => x.name === this.assignToProjectControl?.value)?.id;
  }

  ngOnInit(): void {
    this.setAssignProjectForm();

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
    this.assignProjectForm.reset();
  }

  onSave() {
    if (this.assignedProjectId) {
      this.projectFacade.assignProject(this.bomId, this.assignedProjectId);
      this.onClose();
    }
  }

  onCreate() {
    this.onClose();
    this.createProject.emit();
  }

  setAssignProjectForm() {
    this.assignProjectForm = this.formBuilder.group({
      assignedProject: new FormControl(null, [Validators.required]),
    });
  }
}
