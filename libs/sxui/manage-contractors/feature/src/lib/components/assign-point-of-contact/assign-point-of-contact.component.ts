import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  AssignPopupRequest,
  Contractor,
  DistributorContactModel,
  DistributorContactOperationsModel,
  DistributorSettings,
  DistributorUserModel,
  RelationshipStatusEnum,
  UpdateRelationshipDetailsRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SelectionChangedEvent } from 'devextreme/ui/tag_box';
import { isEqual } from 'lodash';

@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss'],
  standalone: false,
})
export class AssignPointOfContactComponent implements OnInit, OnDestroy {
  @Output() changeRelationshipStatus = new EventEmitter();

  statusList = RelationshipStatusEnum;
  assignPopupData: Contractor;
  users: DistributorUserModel[] = [];
  distributorContacts: DistributorContactModel[] = [];
  //list is used to store copy of the assigned users
  assignedUsersCopy: DistributorUserModel[] = [];
  //list is used to store and operate with users array in the dx-tagbox component
  selectedUsers: DistributorUserModel[] = [];
  //list is used to store and operate with selected users ids in the dx-tagbox component
  selectedUsersIds: number[] = [];
  //list is used to store and operate with selected users ids in the point of contact list component
  pointOfContactList: DistributorUserModel[] = [];
  deletedUsers: DistributorUserModel[] = [];
  newlyAddedUsersCopy: DistributorUserModel[] = [];
  updatedUsersCopy: DistributorUserModel[] = [];
  showSpinner = false;
  defaultPageSize = 100;
  paginationConfig = {
    page: 1,
    pageSize: this.defaultPageSize,
  };
  relationshipStatus: string;
  relationshipStatusUpdated: boolean;

  private readonly unsubscribe$ = new Subject<void>();

  get newlyAddedContacts(): DistributorUserModel[] {
    return this.pointOfContactList.filter((user) => {
      return !this.assignedUsersCopy.some((assignedUser) => assignedUser.id === user.id);
    });
  }

  get statusChanged(): boolean {
    return this.assignPopupData?.status !== this.relationshipStatus;
  }

  get changedContacts(): DistributorUserModel[] {
    if (!this.assignedUsersCopy.length) {
      return this.pointOfContactList.filter((user) => user.notificationFlag || user.attachmentFlag);
    }
    return this.pointOfContactList.filter((user) => {
      const assignedUser = this.assignedUsersCopy.find((assignedUser) => assignedUser.id === user.id);

      return (
        assignedUser &&
        (assignedUser.notificationFlag !== user.notificationFlag || assignedUser.attachmentFlag !== user.attachmentFlag)
      );
    });
  }

  constructor(
    private manageContractorsFacade: ManageContractorsFacade,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.manageContractorsFacade.assignPopupData$.pipe(takeUntil(this.unsubscribe$)).subscribe((assignPopupData) => {
      this.assignPopupData = JSON.parse(JSON.stringify(assignPopupData));
      this.relationshipStatus = this.assignPopupData.status;
      this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);
      this.manageContractorsFacade.loadDistributorContacts(
        this.paginationConfig.page,
        this.paginationConfig.pageSize,
        assignPopupData.relationshipId
      );
      this.showSpinner = true;
    });

    combineLatest([
      this.manageContractorsFacade.getDistributorUsers$,
      this.manageContractorsFacade.getDistributorContacts$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([distributorUsers, distributorContacts]) => {
        if (distributorUsers === null) return;

        if (this.paginationConfig.pageSize < distributorUsers?.totalItems) {
          this.paginationConfig.pageSize = distributorUsers.totalItems;
          this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);

          return;
        }

        this.users = distributorUsers?.items.map((user) => {
          const userAssigned = this.distributorContacts.find((contact) => contact.distributorUser.id === user.id);

          return userAssigned ? { ...user, distributorContactId: userAssigned.id } : user;
        });

        if (distributorContacts?.items.length > 0 && distributorUsers?.items.length > 0) {
          this.distributorContacts = distributorContacts.items;

          this.selectedUsersIds = distributorContacts?.items.map((contact: DistributorContactModel) => {
            return contact?.distributorUser?.id;
          });

          const selectedUsers = this.users?.filter((user: DistributorUserModel) =>
            this.selectedUsersIds?.includes(user?.id)
          );
          this.selectedUsers = selectedUsers.map((user: DistributorUserModel) => {
            const contact = this.distributorContacts.find((contact) => contact.distributorUser.id === user.id);

            return {
              ...user,
              attachmentFlag: contact.attachAnalysisToNotification,
              distributorContactId: contact.id,
              notificationFlag: contact.notifyOfRequests,
            };
          });

          this.pointOfContactList = this.selectedUsers.map((user) => ({ ...user }));

          this.assignedUsersCopy = this.selectedUsers.map((user) => ({ ...user }));
        }

        this.paginationConfig.pageSize = this.defaultPageSize;
        this.showSpinner = false;
      });

    this.manageContractorsFacade.isLoadDistributorUsersFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });

    this.manageContractorsFacade.isLoadDistributorContactFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });

    this.manageContractorsFacade.isUpdateDistributorContactsSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        const noUpdatedOrDeletedUsers = !this.updatedUsersCopy.length && !this.deletedUsers.length;
        const updatedUsersNotChanged = isEqual(this.updatedUsersCopy, this.newlyAddedUsersCopy);

        if (noUpdatedOrDeletedUsers || (updatedUsersNotChanged && !this.deletedUsers.length)) {
          if (this.statusChanged && !this.relationshipStatusUpdated) {
            return;
          }
          this.showSpinner = false;
          this.toastService.success(
            this.translocoService.translate(
              'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess'
            ),
            null,
            2000
          );

          this.onAssignPopUpClose();
        }

        this.newlyAddedUsersCopy = [];
      });

    this.manageContractorsFacade.isUpdateDistributorContactSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.updatedUsersCopy = [];

      if (!this.deletedUsers.length && !this.newlyAddedUsersCopy.length) {
        if (this.statusChanged && !this.relationshipStatusUpdated) {
          return;
        }

        this.showSpinner = false;
        this.toastService.success(
          this.translocoService.translate(
            'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess'
          ),
          null,
          2000
        );

        this.onAssignPopUpClose();
      }
    });

    this.manageContractorsFacade.isDeleteDistributorContactSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.deletedUsers = [];

      if (!this.newlyAddedUsersCopy.length && !this.updatedUsersCopy.length) {
        if (this.statusChanged && !this.relationshipStatusUpdated) {
          return;
        }

        this.showSpinner = false;
        this.toastService.success(
          this.translocoService.translate(
            'manageContractors.assignPointOfContactsDialog.updateContactsInformationSuccess'
          ),
          null,
          2000
        );

        this.onAssignPopUpClose();
      }
    });

    this.manageContractorsFacade.isUpdateDistributorContactsFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.showSpinner = false;
        this.toastService.error(
          this.translocoService.translate(
            'manageContractors.assignPointOfContactsDialog.updateContactsInformationFailure'
          ),
          null,
          2000
        );
      });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.relationshipStatusUpdated = true;

        if (!this.updatedUsersCopy.length && !this.deletedUsers.length && !this.newlyAddedUsersCopy.length) {
          this.showSpinner = false;
          this.toastService.success(
            this.translocoService.translate('distributorManagement.updateRelationshipSuccess'),
            null,
            2000
          );
          this.onAssignPopUpClose();
        }

        this.changeRelationshipStatus.emit({
          updatedData: {
            status: this.relationshipStatus,
          },
          relationshipId: this.assignPopupData.relationshipId,
        });
      });

    this.manageContractorsFacade.isUpdatedRelationshipDetailsFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.showSpinner = false;

        this.toastService.error(
          this.translocoService.translate('distributorManagement.updateRelationshipFailure'),
          null,
          2000
        );
      });
  }

  onUserDelete(id: number) {
    const deletedUser = this.pointOfContactList.find((item: DistributorUserModel) => item.id === id);

    this.pointOfContactList = this.pointOfContactList.filter((item: DistributorUserModel) => item.id !== id);

    this.selectedUsers = this.pointOfContactList.filter((user: DistributorUserModel) => user.id != id);
    this.selectedUsersIds = this.selectedUsers.map((data: DistributorUserModel) => data.id);

    const existingDeletedContactIndex = this.deletedUsers.findIndex((user) => user.id === id);

    if (this.assignedUsersCopy.length && existingDeletedContactIndex === -1 && deletedUser) {
      this.deletedUsers.push(deletedUser);
    }
  }

  onUserSettingChange(user: DistributorUserModel) {
    this.pointOfContactList = this.pointOfContactList.map((item: DistributorUserModel) =>
      item.id === user.id ? { ...item, ...user } : item
    );
  }

  onSelectionChange(event: SelectionChangedEvent): void {
    if (event.addedItems.length) {
      const newItems = event.addedItems.filter(
        (item: DistributorUserModel) => !this.pointOfContactList.some((existingItem) => existingItem.id === item.id)
      );
      this.pointOfContactList = [...this.pointOfContactList, ...newItems];

      const addedContactsIds = event.addedItems.map((item: DistributorUserModel) => item.id);

      this.deletedUsers = this.deletedUsers.filter(
        (deleteContact: DistributorUserModel) => !addedContactsIds.includes(deleteContact.id)
      );
    }

    if (
      event.removedItems.length &&
      this.selectedUsers.length === event.removedItems.length &&
      this.selectedUsers.length === this.pointOfContactList.length
    ) {
      event.removedItems.forEach((user: DistributorUserModel) => {
        this.onUserDelete(user.id);
      });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    this.resetDistributorContactsData();
  }

  resetDistributorContactsData(): void {
    this.manageContractorsFacade.resetDistributorContactsData();
  }

  getStatus(status: string) {
    switch (status) {
      case RelationshipStatusEnum.Approved:
        return 'approved';

      case RelationshipStatusEnum.Pending:
        return 'pending';

      case RelationshipStatusEnum.Rejected:
        return 'rejected';
    }
  }

  onAssignPopUpClose() {
    const assignPopupRequest: AssignPopupRequest = {
      flag: false,
      data: null,
    };

    this.manageContractorsFacade.closeAssignPopUp(assignPopupRequest);
  }

  onSubmit(): void {
    this.updatedUsersCopy = this.changedContacts.map((user) => ({ ...user }));
    this.newlyAddedUsersCopy = this.newlyAddedContacts.map((contact) => ({ ...contact }));

    this.showSpinner = true;

    if (this.newlyAddedUsersCopy.length) {
      this.newlyAddedUsersCopy.forEach((value, index) => {
        this.manageContractorsFacade.updateDistributorContacts(
          this.newlyAddedUsersCopy[index],
          this.assignPopupData.relationshipId
        );
      });
    }

    if (this.deletedUsers.length) {
      let deletedUsersIds = this.deletedUsers.map((user: DistributorUserModel) => user.distributorContactId);

      this.manageContractorsFacade.deleteDistributorContact(deletedUsersIds);
    }

    if (this.updatedUsersCopy.length) {
      let changes = [];

      this.updatedUsersCopy.forEach((contact: DistributorUserModel) => {
        const changedExistingContact = this.assignedUsersCopy.find(
          (assignedContact: DistributorUserModel) => assignedContact.id === contact.id
        );

        if (changedExistingContact && contact.attachmentFlag !== changedExistingContact.attachmentFlag) {
          changes = [
            ...changes,
            {
              contactId: contact.distributorContactId,
              operation: this.prepareOperationsObject(
                DistributorSettings.AttachAnalysisToNotification,
                contact.attachmentFlag
              ),
            },
          ];
        }

        if (changedExistingContact && contact.notificationFlag !== changedExistingContact.notificationFlag) {
          changes = [
            ...changes,
            {
              contactId: contact.distributorContactId,
              operation: this.prepareOperationsObject(DistributorSettings.NotifyOfRequests, contact.notificationFlag),
            },
          ];
        }
      });

      this.manageContractorsFacade.updateDistributorContact(changes);
    }

    if (this.statusChanged) {
      this.updateRelationshipStatus();
    }
  }

  updateRelationshipStatus(): void {
    const action: UpdateRelationshipDetailsRequest = {
      op: 'add',
      path: '/Status',
      value: this.relationshipStatus,
    };

    this.manageContractorsFacade.updateRelationshipDetails(this.assignPopupData.relationshipId, [action]);
  }

  prepareOperationsObject(setting: DistributorSettings, value: boolean): DistributorContactOperationsModel {
    return {
      op: 'replace',
      value: value ? 'True' : 'False',
      path: `/details/${setting}`,
    };
  }
}
