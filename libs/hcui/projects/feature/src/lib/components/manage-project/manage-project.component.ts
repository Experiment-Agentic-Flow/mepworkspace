import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ProjectModel, ProjectUserRole } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade, ProjectStatus } from '@hcworkspace/hcui/projects/data-access';
import { filter } from 'rxjs/operators';
import { EmailChipsInputComponent } from '../email-chips-input/email-chips-input.component';
import { emailChipsValidator, hasValidEmail } from '../../validators/emailValidator';

@Component({
  selector: 'mep-manage-project',
  templateUrl: './manage-project.component.html',
  styleUrls: ['./manage-project.component.scss'],
})
export class ManageProjectComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() isNewProject: boolean;
  @Input() projectData: ProjectModel;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('projectName') projectNameInput: ElementRef;
  @ViewChild(EmailChipsInputComponent) emailChipsInput: EmailChipsInputComponent;

  projectForm: FormGroup;
  isFormSubmitted: boolean = false;

  constructor(private formBuilder: FormBuilder, private projectsFacade: ProjectsFacade) {}

  ngOnInit() {
    this.projectForm = this.formBuilder.group({
      id: [],
      projectName: ['', [this.whitespaceValidator]],
      projectDescription: [],
      startDate: [],
      endDate: [],
      projectUsers: [[],emailChipsValidator]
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

    if (this.isNewProject) {

      this.projectsFacade.connectLicenseId$.subscribe((licenseId) => {
        const project = this.getProject(licenseId);

        this.projectsFacade.createProject(project);
      });

      this.projectsFacade.createProjectStatus$
        .pipe(filter((status) => status === ProjectStatus.CreateProjectSuccess))
        .subscribe((_) => {
          this.isFormSubmitted = false;
          this.closePopUp();
        });

    } else {
      const project = this.getProject(null);

      this.projectsFacade.editProject(project);

      this.projectsFacade.editProjectStatus$
        .pipe(filter((status) => status === ProjectStatus.EditProjectSuccess))
        .subscribe((_) => {
          this.isFormSubmitted = false;
          this.closePopUp();
        });
    }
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
      users: this.getUsers(this.projectForm.value.projectUsers),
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
  }

  setEditValues() {
    this.projectForm = this.formBuilder.group({
      id: [this.projectData?.id],
      projectName: [this.projectData?.name ?? '', [this.whitespaceValidator]],
      projectDescription: [this.projectData?.description],
      startDate: [this.projectData?.startDate],
      endDate: [this.projectData?.endDate],
      projectUsers: [["user@email.com"],emailChipsValidator]
    });
  }

  hasValidEmail(item){
    return hasValidEmail(item);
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
}
