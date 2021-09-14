import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProjectModel, ProjectUserRole } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade, ProjectStatus } from '@hcworkspace/hcui/projects/data-access';
import { filter, skip, takeWhile } from 'rxjs/operators';
import { EmailInputComponent } from 'libs/shared/ui/src/lib/components/email-input/email-input.component';
@Component({
  selector: 'mep-manage-project',
  templateUrl: './manage-project.component.html',
  styleUrls: ['./manage-project.component.scss'],
})
export class ManageProjectComponent implements OnInit, OnDestroy {
  @ViewChild(EmailInputComponent) emailInput: EmailInputComponent;
  @ViewChild('projectName') projectNameInput: ElementRef;

  @Input() isPopUpVisible: boolean;
  @Input() isNewProject: boolean;
  @Input() projectData: ProjectModel;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  alive = true;
  projectForm: FormGroup;
  isFormSubmitted: boolean = false;
  showSpinner = false;

  constructor(private formBuilder: FormBuilder, private projectsFacade: ProjectsFacade) {}

  ngOnInit() {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: ['', [this.whitespaceValidator]],
      projectDescription: [],
      startDate: [],
      endDate: [],
      projectUsers: []
    });
  }

  invalidProjectName() {
    const nameControl = this.projectForm.get('projectName');
    return nameControl.invalid && this.isFormSubmitted;
  }

  whitespaceValidator = (control: AbstractControl) => {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  };
 
  onSubmit(event) {
    this.isFormSubmitted = true;
    if (this.projectForm.invalid) {
      return;
    }

    this.showSpinner = true;

    if (this.isNewProject) {
      this.projectsFacade.connectLicenseId$.subscribe((licenseId) => {
        const project = this.getProject(licenseId);
        this.projectsFacade.createProject(project);
      });
    } else {
      const project = this.getProject(null);
      this.projectsFacade.editProject(project);
    }

    this.projectsFacade.projectStatus$.pipe(takeWhile(() => this.alive))
      .subscribe((status)  => {
      if (status === ProjectStatus.CreateProjectSuccess || status === ProjectStatus.EditProjectSuccess){
        this.isFormSubmitted = false;
        this.closePopUp();
        this.showSpinner = false;
      }
      else if (status === ProjectStatus.CreateProjectFailed || status === ProjectStatus.EditProjectFailed){
        this.showSpinner = false;
      }
      
    });
  }

  getProject(licenseId) {
    return {
      id: this.projectForm.value.id,
      name: this.projectForm.value.projectName,
      description: this.projectForm.value.projectDescription,
      startDate:
        this.projectForm.value.startDate <= this.projectForm.value.endDate
          ? this.projectForm.value.startDate
          : undefined,
      endDate: this.projectForm.value.endDate,
      users: this.getUsers(this.projectForm.value.projectUsers?.emails),
      licenseId: licenseId,
    };
  }

  getUsers(userList){
    const users = [];
    for (let index = 0; index < userList?.length; index++) {
      users[index] = {email: userList[index],role: ProjectUserRole.ADMIN};
    }

    return users;
  }

  closePopUp() {
    this.close.emit(false);
    this.projectForm.reset();
    this.emailInput.reset();
  }

  setEditValues() {
    this.projectForm = this.formBuilder.group({
      id: [this.projectData?.id],
      projectName: [this.projectData?.name ?? '', [this.whitespaceValidator]],
      projectDescription: [this.projectData?.description],
      startDate: [this.projectData?.startDate],
      endDate: [this.projectData?.endDate],
      projectUsers: [this.projectData?.users],
    });
  }

  onShowing() {
    if (!this.isNewProject) {
      this.setEditValues();
    }
  }

  onShown() {
    this.isFormSubmitted = false;
    this.projectNameInput.nativeElement.focus();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
