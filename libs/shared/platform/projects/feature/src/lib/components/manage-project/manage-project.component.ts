import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { EmailInputComponent } from '@hcworkspace/shared/legacy/ui';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import {
  AddressRequest,
  ProjectModel,
  ProjectStatus,
  ProjectUser,
  ProjectUserRole,
  ProjectUserStatus,
  SaveProjectConfig,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { CivicAddress, CivicAddressComponent } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { TranslocoService } from '@jsverse/transloco';
import { StateService } from '../../application-services/state.service';
import { ManageProjectService } from '../../services/manage-project.service';

@Component({
  selector: 'mep-manage-project',
  templateUrl: './manage-project.component.html',
  styleUrls: ['./manage-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageProjectComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild(EmailInputComponent) emailInput: EmailInputComponent;
  @ViewChild('projectName') projectNameInput: ElementRef;
  @ViewChild('projectAddress') civicAddressComponent: CivicAddressComponent;

  @Input() isPopUpVisible: boolean;
  @Input() isNewProject: boolean;
  /**
   * Optionally defines the project name to be filled for a new project.
   */
  @Input() newProjectName: string;
  @Output() close: EventEmitter<CloseArgs> = new EventEmitter();
  @Output() showPreviousPopup: EventEmitter<boolean> = new EventEmitter();
  @Output() open: EventEmitter<boolean> = new EventEmitter();

  loadedAddress: CivicAddress;

  unsubscribe = new Subject<void>();
  readonly projectForm = this.manageProjectService.createProjectForm();
  isFormSubmitted = false;
  showSpinner = false;
  selectedProjectUsers: UserDetailsResponse[] = [];
  selectedProject: ProjectModel;
  currentUserId: string;
  isProjectAddressVisible = false;
  addressUuid: string;
  selectedTab: number;
  PROJECT_DESCRIPTION_MAX_LENGTH = 1024;
  tabs = [];
  isAddressActive: boolean = false;
  isAddressFormRequired: boolean = false;

  constructor(
    private projectsFacade: ProjectsFacade,
    private manageProjectService: ManageProjectService,
    private stateService: StateService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    this.stateService.isProjectAddressVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
      this.isProjectAddressVisible = data;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.isPopUpVisible?.currentValue) {
      this.resetProjectForm();
      this.isAddressActive = false;
    } else {
      this.setTabs();
    }
  }

  ngOnInit() {
    this.stateService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe((userId) => {
      this.currentUserId = userId;
    });

    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe)).subscribe((project) => {
      this.selectedProject = <any>project;
      this.addressUuid = project?.address?.text;

      if (!this.isNewProject) {
        this.resetProjectForm();
      }
    });

    this.projectsFacade.selectedProjectUsers$.pipe(takeUntil(this.unsubscribe)).subscribe((projectUsers) => {
      this.selectedProjectUsers = projectUsers ?? [];
      if (!this.isNewProject) {
        this.setEditValues();
      }
    });
  }

  onCreateEvent() {
    let civicAddressForm = this.civicAddressComponent?.civicAddressForm;

    this.isFormSubmitted = true;
    this.showSpinner = true;

    if (this.isProjectAddressVisible && civicAddressForm?.valid && this.isAddressFormRequired) {
      //the below code from this if block is used on the Supplier Exchange project to create address/project
      this.onCreateWithAddress();
    } else {
      //the below code from this if block is used on the MEPEstimation project to create only project
      this.onCreateWithoutAddress();
    }
  }

  onAddressChange(event: { updatedCivicAddress: CivicAddress }): void {
    const { updatedCivicAddress } = event;

    this.isAddressFormRequired = Object.values(updatedCivicAddress).some((value) => {
      return value !== null && typeof value === 'string' && value.trim() !== '';
    });
  }

  onTabChange(event: any) {
    this.tabs.forEach((x) => (x.active = false));
    this.tabs.find((x) => x.id === event.detail).active = true;

    this.isAddressActive = this.isAddressTabActive();
  }

  private onCreateWithAddress() {
    let civicAddressForm = this.civicAddressComponent.civicAddressForm;

    if (civicAddressForm.valid && this.projectForm.valid) {
      const newAddress = this.getAddressFromForm(civicAddressForm);
      this.projectsFacade.createAddress(newAddress);

      this.projectsFacade.isCreateProjectSuccess$.pipe(take(1), takeUntil(this.unsubscribe)).subscribe((response) => {
        this.projectsFacade.updateAddress(this.addressUuid, newAddress, response.payload.id);
      });

      this.projectsFacade.isCreateProjectFailure$.pipe(take(1), takeUntil(this.unsubscribe)).subscribe((_) => {
        this.toastService.error(`${this.translocoService.translate('projects.createProjectFailed')}`);
        this.closePopUp();
        this.showSpinner = false;
      });

      this.projectsFacade.isCreatedAddressSuccess$.pipe(take(1), takeUntil(this.unsubscribe)).subscribe((response) => {
        this.addressUuid = response.addressId;
        this.createProject(this.addressUuid);
      });

      this.projectsFacade.isCreatedAddressFailure$.pipe(take(1), takeUntil(this.unsubscribe)).subscribe((_) => {
        this.toastService.error(`${this.translocoService.translate('projects.createProjectFailed')}`);
        this.showSpinner = false;
      });
    } else {
      this.showSpinner = false;
      this.changeTab(this.projectForm.valid, civicAddressForm.valid);
    }
  }

  private onCreateWithoutAddress() {
    if (this.projectForm.invalid) {
      this.showSpinner = false;
      return;
    }

    this.createProject();
  }

  onUpdateEvent() {
    this.isFormSubmitted = true;
    this.showSpinner = true;

    if (this.isProjectAddressVisible) {
      //the below code from this if block is used on the Supplier Exchange project to update address/project
      this.onUpdateWithAddress();
    } else {
      //the below code from this if block is used on the MEPEstimation project to update only project
      this.onUpdateWithoutAddress();
    }
  }

  private onUpdateWithAddress() {
    let civicAddressForm = this.civicAddressComponent.civicAddressForm;

    if (civicAddressForm.valid && this.projectForm.valid) {
      const addressRequest = this.getAddressFromForm(civicAddressForm);

      if (this.addressUuid) {
        this.projectsFacade.updateAddress(this.addressUuid, addressRequest, this.selectedProject.id);
        this.updateProject(this.addressUuid);
      } else {
        this.projectsFacade.createAddress(addressRequest);

        this.projectsFacade.isCreatedAddressSuccess$
          .pipe(take(1), takeUntil(this.unsubscribe))
          .subscribe((response) => {
            this.addressUuid = response.addressId;
            this.updateProject(this.addressUuid);
          });

        this.projectsFacade.isCreatedAddressFailure$.pipe(take(1), takeUntil(this.unsubscribe)).subscribe((_) => {
          this.toastService.error(`${this.translocoService.translate('projects.createProjectFailed')}`);
          this.closePopUp();
          this.showSpinner = false;
        });
      }
    } else {
      this.showSpinner = false;
      this.changeTab(this.projectForm.valid, civicAddressForm.valid);
    }
  }

  private onUpdateWithoutAddress() {
    if (this.projectForm.invalid) {
      this.showSpinner = false;
      return;
    }

    this.updateProject();
  }

  closePopUp(args?: CloseArgs) {
    this.close.emit(args || {});
    this.clearForm();
  }

  emitPreviousPopupVisibility() {
    this.showPreviousPopup.emit(true);
  }

  setEditValues() {
    const userEmails = this.getUsersForView(this.selectedProjectUsers);
    this.manageProjectService.patchFormValue(this.projectForm, this.selectedProject, userEmails);
  }

  onShowing() {
    this.open.emit();
  }

  isAddressTabActive(): boolean {
    return this.tabs.find((x) => x.active).id === 'projectAddressTab';
  }

  private resetProjectForm() {
    if (!this.isNewProject && this.selectedProject) {
      this.projectsFacade.loadUsersForProject(this.selectedProject.id);

      if (this.isProjectAddressVisible) {
        this.loadAddressInformation();
      }
    } else {
      this.clearForm();

      if (this.newProjectName) {
        this.projectForm.patchValue({ projectName: this.newProjectName });
      }
    }
  }

  clearForm() {
    this.projectForm.reset();
    this.emailInput?.reset();
    this.selectedProjectUsers = [];

    if (this.isProjectAddressVisible) {
      this.civicAddressComponent?.civicAddressForm?.reset();
      this.selectedTab = 0;
    }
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

  onStartDateChanged() {
    this.projectForm.get('endDate').updateValueAndValidity();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  private setTabs() {
    this.tabs = [
      {
        active: true,
        id: 'projectDetailsTab',
        label: this.translocoService.translate('projects.tab.projectDetails'),
      },
      {
        active: false,
        id: 'projectAddressTab',
        label: this.translocoService.translate('projects.tab.projectAddress'),
      },
    ];
  }

  private createProject(addressUuid: string = null) {
    this.projectsFacade.connectLicenseId$.pipe(takeUntil(this.unsubscribe)).subscribe((licenseId) => {
      const config: SaveProjectConfig = {
        project: this.manageProjectService.getProjectFromForm(licenseId, this.projectForm, addressUuid),
        usersToAdd: this.getUsersToAdd(true),
      };
      this.projectsFacade.createProject(config);
    });

    this.handleProjectStatusChange();
  }

  private updateProject(addressUuid: string = null) {
    const config: SaveProjectConfig = {
      project: this.manageProjectService.getProjectFromForm(
        this.selectedProject.license?.id || null,
        this.projectForm,
        addressUuid
      ),
      usersToAdd: this.getUsersToAdd(false),
      usersToRemove: this.getUsersToRemove(),
      currentUserRole: this.selectedProject.currentUserRole,
    };
    this.projectsFacade.editProject(config);

    this.handleProjectStatusChange();
  }

  private handleProjectStatusChange() {
    this.projectsFacade.projectStatus$.pipe(takeUntil(this.unsubscribe)).subscribe((status) => {
      if (status === ProjectStatus.CreateProjectSuccess) {
        this.isFormSubmitted = false;

        this.projectsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
          this.closePopUp({ createdProjectId: selectedProjectId });
          this.showSpinner = false;
        });
      } else if (status === ProjectStatus.EditProjectSuccess) {
        this.isFormSubmitted = false;
        this.closePopUp();
        this.showSpinner = false;
      } else if (status === ProjectStatus.CreateProjectFailed || status === ProjectStatus.EditProjectFailed) {
        this.showSpinner = false;
      }
    });
  }

  private getAddressFromForm(civicAddressForm: FormGroup) {
    return {
      address1: civicAddressForm.value.address1 ?? '',
      address2: civicAddressForm.value.address2 ?? '',
      city: civicAddressForm.value.city ?? '',
      stateProvince: civicAddressForm.value.stateProvince ?? '',
      country: civicAddressForm.value.country ?? '',
      postalCode: civicAddressForm.value.postalCode ?? '',
    } as AddressRequest;
  }

  private loadAddressInformation() {
    this.projectsFacade.address$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
      if (response?.address) {
        const { address } = response;
        let civicAddress = {
          address1: address?.address1,
          address2: address?.address2,
          city: address?.city,
          country: address?.country,
          stateProvince: address?.stateProvince,
          postalCode: address?.postalCode,
        } as CivicAddress;
        this.loadedAddress = civicAddress;
      }
    });
  }

  private changeTab(isProjectFormValid: boolean, isAddressFormValid: boolean) {
    this.selectedTab = !isProjectFormValid && isAddressFormValid ? 0 : 1;
  }
}

type CloseArgs = {
  createdProjectId?: string;
};
