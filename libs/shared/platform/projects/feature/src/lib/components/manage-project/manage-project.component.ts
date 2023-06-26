import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ProjectModel,
  ProjectStatus,
  ProjectUser,
  ProjectUserRole,
  ProjectUserStatus,
  SaveProjectConfig,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { EmailInputComponent } from '@hcworkspace/shared/legacy/ui';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { StateService } from '../../application-services/state.service';
import { ManageProjectService } from '../../services/manage-project.service';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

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
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() open: EventEmitter<boolean> = new EventEmitter();

  unsubscribe = new Subject();
  projectForm: FormGroup;
  isFormSubmitted: boolean = false;
  showSpinner = false;
  selectedProjectUsers: UserDetailsResponse[] = [];
  selectedProject: ProjectModel;
  currentUserId: string;
  isPojectAddressVisible = false;

  constructor(
    private projectsFacade: ProjectsFacade,
    private manageProjectService: ManageProjectService,
    private stateService: StateService,
    private matIconRegistry: MatIconRegistry,
    private domSanitzer: DomSanitizer
  ) {
    this.stateService.isPojectAddressVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
      this.isPojectAddressVisible = data;
    });

    if(this.isPojectAddressVisible) {
      this.matIconRegistry.addSvgIcon(
        'project-details',
        this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/project-details.svg')
      );

      this.matIconRegistry.addSvgIcon(
        'project-address',
        this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/project-address.svg')
      );

      this.matIconRegistry.addSvgIcon(
        'project-team',
        this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/project-team.svg')
      );
    }
  }

  ngOnInit() {
    this.projectForm = this.manageProjectService.createProjectForm();

    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe)).subscribe((project) => {
      this.selectedProject = <any>project;
      if (!this.isNewProject) {
        this.setEditValues();
      }
    });

    this.projectsFacade.selectedProjectUsers$.pipe(takeUntil(this.unsubscribe)).subscribe((projectUsers) => {
      this.selectedProjectUsers = projectUsers ?? [];
      if (!this.isNewProject) {
        this.setEditValues();
      }
    });

    this.stateService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe((userId) => {
      this.currentUserId = userId;
    });
  }

  onSubmit(event) {
    this.isFormSubmitted = true;
    if (this.projectForm.invalid) {
      return;
    }

    this.showSpinner = true;

    if (this.isNewProject) {
      this.projectsFacade.connectLicenseId$.pipe(takeUntil(this.unsubscribe)).subscribe((licenseId) => {
        const config: SaveProjectConfig = {
          project: this.manageProjectService.getProjectFromForm(licenseId, this.projectForm),
          usersToAdd: this.getUsersToAdd(true),
        };
        this.projectsFacade.createProject(config);
      });
    } else {
      const config: SaveProjectConfig = {
        project: this.manageProjectService.getProjectFromForm(null, this.projectForm),
        usersToAdd: this.getUsersToAdd(false),
        usersToRemove: this.getUsersToRemove(),
        currentUserRole: this.selectedProject.currentUserRole,
      };
      this.projectsFacade.editProject(config);
    }

    this.projectsFacade.projectStatus$.pipe(takeUntil(this.unsubscribe)).subscribe((status) => {
      if (status === ProjectStatus.CreateProjectSuccess || status === ProjectStatus.EditProjectSuccess) {
        this.isFormSubmitted = false;
        this.closePopUp();
        this.showSpinner = false;
      } else if (status === ProjectStatus.CreateProjectFailed || status === ProjectStatus.EditProjectFailed) {
        this.showSpinner = false;
      }
    });
  }

  closePopUp() {
    this.close.emit(false);
    this.clearForm();
  }

  setEditValues() {
    const userEmails = this.getUsersForView(this.selectedProjectUsers);
    this.manageProjectService.patchFormValue(this.projectForm, this.selectedProject, userEmails);
  }

  onShowing() {
    this.open.emit();

    if (!this.isNewProject) {
      this.projectsFacade.loadUsersForProject(this.selectedProject.id);
      this.setEditValues();
    } else {
      this.clearForm();
    }
  }

  clearForm() {
    this.projectForm?.reset();
    this.emailInput?.reset();
    this.selectedProjectUsers = [];
  }

  onShown() {
    this.isFormSubmitted = false;
    this.projectNameInput.nativeElement.focus();
  }

  getUsersToRemove() {
    const formEmailList: string[] = this.projectForm.value.projectUsers?.emails ?? [];
    const removedUserList: ProjectUser[] = [];

    this.selectedProjectUsers.forEach((user) => {
      const isRemovedUser = !formEmailList.some((email) => email.toLowerCase() === user.email.toLowerCase());
      const isValidRemoval = user.tiduuid !== this.currentUserId && user.status !== ProjectUserStatus.REMOVED;
      if (isRemovedUser && isValidRemoval) {
        removedUserList.push({ id: user.id, email: user.email });
      }
    });

    return removedUserList;
  }

  getUsersToAdd(isNewProject: boolean) {
    const formEmailList: string[] = this.projectForm.value.projectUsers?.emails ?? [];
    const formUserList = formEmailList.map((email) => ({ email: email, role: ProjectUserRole.USER }));
    if (isNewProject) {
      return formUserList;
    }

    const addedUserList = formUserList.filter((formUser) => {
      const isNewProjectUser = !this.selectedProjectUsers.some(
        (user) => user.email.toLowerCase() === formUser.email.toLowerCase()
      );
      const isReAddedUser = this.selectedProjectUsers.some((user) => {
        return user.email.toLowerCase() === formUser.email.toLowerCase() && user.status === ProjectUserStatus.REMOVED;
      });
      return isNewProjectUser || isReAddedUser;
    });

    return addedUserList;
  }

  getUsersForView(projectUsers: UserDetailsResponse[]) {
    const filteredUsers = projectUsers.filter((user) => {
      // Ignore the current user and any deleted users
      return user.tiduuid !== this.currentUserId && user.status !== ProjectUserStatus.REMOVED;
    });
    return filteredUsers.map((user) => user.email);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
