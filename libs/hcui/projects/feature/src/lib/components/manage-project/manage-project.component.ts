import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { ProjectModel, ProjectUser, ProjectUserRole, ProjectStatus, ProjectUserStatus, SaveProjectConfig, UserDetailsResponse } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { EmailInputComponent } from '@hcworkspace/shared/ui';
import { Subject } from 'rxjs';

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
  @Input() isTrialUser: boolean;
  @Input() projectData: ProjectModel;
  @Input() currentUserId: string;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  unsubscribe = new Subject();
  projectForm: FormGroup;
  isFormSubmitted: boolean = false;
  showSpinner = false;
  selectedProjectUsers: UserDetailsResponse[] = [];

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
      this.projectsFacade.connectLicenseId$.pipe(takeUntil(this.unsubscribe)).subscribe((licenseId) => {
        const config: SaveProjectConfig = {
          project: this.getProject(licenseId),
          usersToAdd: this.getUsersToAdd(true)
        }
        this.projectsFacade.createProject(config);
      });
    } else {
      const config: SaveProjectConfig = {
        project: this.getProject(null),
        usersToAdd: this.getUsersToAdd(false),
        usersToRemove: this.getUsersToRemove(),
        currentUserRole: this.projectData.currentUserRole
      }
      this.projectsFacade.editProject(config);
    }

    this.projectsFacade.projectStatus$.pipe(takeUntil(this.unsubscribe)).subscribe((status)  => {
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
      licenseId: licenseId
    };
  }

  closePopUp() {
    this.close.emit(false);
    this.projectForm.reset();
    this.emailInput.reset();
    this.selectedProjectUsers = [];
  }

  setEditValues() {
    this.projectsFacade.selectedProjectUsers$.pipe(takeUntil(this.unsubscribe)).subscribe(projectUsers => {
      projectUsers = projectUsers ?? [];
      this.selectedProjectUsers = projectUsers;
      const userEmails = this.getUsersForView(projectUsers);

      this.projectForm.patchValue({
        id: this.projectData?.id,
        projectName: this.projectData?.name ?? '',
        projectDescription: this.projectData?.description ?? '',
        startDate: this.projectData?.startDate ?? null,
        endDate: this.projectData?.endDate ?? null,
        projectUsers: userEmails
      });
    });
  }

  onShowing() {
    if (!this.isNewProject) {
      this.projectsFacade.loadUsersForProject(this.projectData.id);
      this.setEditValues();
    }
  }

  onShown() {
    this.isFormSubmitted = false;
    this.projectNameInput.nativeElement.focus();
  }

  getUsersToRemove() {
    const formEmailList: string[] = this.projectForm.value.projectUsers?.emails ?? [];
    const removedUserList: ProjectUser[] = [];

    this.selectedProjectUsers.forEach(user => {
      const isRemovedUser = !formEmailList.some(email => email.toLowerCase() === user.email.toLowerCase());
      const isValidRemoval = user.tiduuid !== this.currentUserId && user.status !== ProjectUserStatus.REMOVED;
      if (isRemovedUser && isValidRemoval) {
        removedUserList.push({ id: user.id, email: user.email });
      }
    });

    return removedUserList;
  }

  getUsersToAdd(isNewProject: boolean) {
    const formEmailList: string[] = this.projectForm.value.projectUsers?.emails ?? [];
    const formUserList = formEmailList.map(email => ({ email: email, role: ProjectUserRole.ADMIN }));
    if (isNewProject) { 
      return formUserList;
    }

    const addedUserList = formUserList.filter(formUser => {
      const isNewProjectUser = !this.selectedProjectUsers.some(user => user.email.toLowerCase() === formUser.email.toLowerCase());
      const isReAddedUser = this.selectedProjectUsers.some(user => {
        return user.email.toLowerCase() === formUser.email.toLowerCase() && user.status === ProjectUserStatus.REMOVED;
      });
      return isNewProjectUser || isReAddedUser;
    });

    return addedUserList;
  }

  getUsersForView(projectUsers: UserDetailsResponse[]) {
    const filteredUsers = projectUsers.filter(user => { 
      // Ignore the current user and any deleted users
      return user.tiduuid !== this.currentUserId && user.status !== ProjectUserStatus.REMOVED;
    });
    return filteredUsers.map(user => user.email);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
