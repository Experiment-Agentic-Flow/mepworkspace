import { Component, OnDestroy, OnInit } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  AssignPopupRequest,
  Contractor,
  DistributorContactModel,
  RelationshipStatusEnum
} from '@hcworkspace/sxui/manage-contractors/model';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SelectionChangedEvent } from 'devextreme/ui/tag_box';
import {
  DistributorContactOperationsModel
} from '../../../../../model/src/lib/models/distributor-contact-operations.model';
import { DistributorSettings } from '../../../../../model/src/lib/models/distrobutor-settings.enum';

@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss']
})
export class AssignPointOfContactComponent implements OnInit, OnDestroy {
  statusList = RelationshipStatusEnum;
  assignPopupData: Contractor;
  users: DistributorContactModel[] = [];
  //list is used to store copy of the assigned contacts
  assignedContactsCopy: DistributorContactModel[] = [];
  //list is used to store and operate with users array in the dx-tagbox component
  selectedUsers: DistributorContactModel[] = [];
  //list is used to store and operate with selected users ids in the dx-tagbox component
  selectedUsersIds: number[] = [];
  //list is used to store and operate with selected users ids in the point of contact list component
  pointOfContactList: DistributorContactModel[] = [];
  deletedContacts: DistributorContactModel[] = [];
  showSpinner = false;
  defaultPageSize = 100;
  paginationConfig = {
    page: 1,
    pageSize: this.defaultPageSize
  };

  private readonly unsubscribe$ = new Subject<void>();

  get newlyAddedContacts(): DistributorContactModel[] {
    return this.pointOfContactList.filter((user) => {
      return !this.assignedContactsCopy.some((assignedUser) => assignedUser.id === user.id);
    });
  }

  get changedContacts(): DistributorContactModel[] {
    if (!this.assignedContactsCopy.length) {
      return this.pointOfContactList.filter((user) => user.notificationFlag || user.attachmentFlag);
    }

    return this.pointOfContactList.filter((user) => {
      const assignedUser = this.assignedContactsCopy.find((assignedUser) => assignedUser.id === user.id);

      return assignedUser && (assignedUser.notificationFlag !== user.notificationFlag || assignedUser.attachmentFlag !== user.attachmentFlag);
    });
  }

  constructor(private manageContractorsFacade: ManageContractorsFacade,
              private translocoService: TranslocoService,
              private toastService: MepToastService) {
  }

  ngOnInit() {
    this.manageContractorsFacade.assignPopupData$.pipe(takeUntil(this.unsubscribe$))
      .subscribe((assignPopupData) => {
        this.assignPopupData = JSON.parse(JSON.stringify(assignPopupData));

        this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);
        this.manageContractorsFacade.loadDistributorContacts(this.paginationConfig.page, this.paginationConfig.pageSize, assignPopupData.relationshipId);
        this.showSpinner = true;
      });

    combineLatest([this.manageContractorsFacade.getDistributorUsers$, this.manageContractorsFacade.getDistributorContacts$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([distributorUsers, distributorContacts]) => {
        if (distributorUsers === null) return;

        if (this.paginationConfig.pageSize < distributorUsers?.totalItems) {
          this.paginationConfig.pageSize = distributorUsers.totalItems;
          this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);

          return;
        }

        this.users = distributorUsers?.items;

        if (distributorContacts?.items.length > 0 && distributorUsers?.items.length > 0) {
          this.selectedUsersIds = distributorContacts?.items.map((contact: DistributorContactModel) => {
            return contact?.distributorUser?.id;
          });

          this.selectedUsers = this.users?.filter((user: DistributorContactModel) => this.selectedUsersIds?.includes(user?.id));

          this.assignedContactsCopy = [...this.selectedUsers];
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

    this.manageContractorsFacade.isUpdateDistributorContactsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.onAssignPopUpClose();

      this.toastService.success(this.translocoService.translate('manageContractors.assignPointOfContactsDialog.assignPointOfContactsSuccess'
        ),
        null,
        1200);
    });

    this.manageContractorsFacade.isUpdateDistributorContactsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.toastService.error(this.translocoService.translate('manageContractors.assignPointOfContactsDialog.assignPointOfContactsFailure'),
        null,
        1200);
    });
  }

  onUserDelete(id: number) {
    const deletedUser = this.pointOfContactList.find((item: DistributorContactModel) => item.id === id);

    this.pointOfContactList = this.pointOfContactList.filter(
      (item: DistributorContactModel) => item.id !== id
    );

    this.selectedUsers = this.pointOfContactList.filter((user: DistributorContactModel) => user.id != id);
    this.selectedUsersIds = this.selectedUsers.map((data: DistributorContactModel) => data.id);

    const existingDeletedContactIndex = this.deletedContacts.findIndex((user) => user.id === id);

    if (this.assignedContactsCopy.length && existingDeletedContactIndex === -1 && deletedUser) {
      this.deletedContacts.push(deletedUser);
    }
  }

  onUserSettingChange(user: DistributorContactModel) {
    this.pointOfContactList = this.pointOfContactList.map((item: DistributorContactModel) =>
      item.id === user.id ? { ...item, ...user } : item
    );
  }

  onSelectionChange(event: SelectionChangedEvent): void {
    if (event.addedItems.length) {
      const newItems = event.addedItems.filter((item: DistributorContactModel) =>
        !this.pointOfContactList.some(existingItem => existingItem.id === item.id)
      );

      this.pointOfContactList = [...this.pointOfContactList, ...newItems];

      const addedContactsIds = event.addedItems.map((item: DistributorContactModel) => item.id);

      this.deletedContacts = this.deletedContacts.filter((deleteContact: DistributorContactModel) =>
        !addedContactsIds.includes(deleteContact.id)
      );
    }

    if (event.removedItems.length) {
      //TODO: add a case when all items were deleted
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
      data: null
    };

    this.manageContractorsFacade.closeAssignPopUp(assignPopupRequest);
  }

  onSubmit(): void {
    this.showSpinner = true;

    if (this.newlyAddedContacts.length) {
      this.newlyAddedContacts.forEach((value, index) => {
          this.manageContractorsFacade.updateDistributorContacts(this.newlyAddedContacts[index], this.assignPopupData.relationshipId);
        }
      );
    }

    if (this.changedContacts.length) {
      this.changedContacts.forEach((contact: DistributorContactModel) => {
        const changedExistingContact = this.assignedContactsCopy.find((assignedContact: DistributorContactModel) => assignedContact.id === contact.id);
        console.log(changedExistingContact, 'changedExistingContact');
        // if (changedExistingContact && contact.attachmentFlag !== changedExistingContact.attachmentFlag) {
        //   console.log('should update attachmentFlag');
        //   this.manageContractorsFacade.changeDistributorContactSetting(changedExistingContact.id, this.prepareOperationsObject(DistributorSettings.AttachAnalysisToNotification, contact.attachmentFlag));
        // }
        //
        // if (changedExistingContact && contact.notificationFlag !== changedExistingContact.notificationFlag) {
        //   console.log('should update notificationFlag');
        //   this.manageContractorsFacade.changeDistributorContactSetting(changedExistingContact.id, this.prepareOperationsObject(DistributorSettings.NotifyOfRequests, contact.notificationFlag));
        // }
      });
    }

    if (this.deletedContacts) {
      //todo
    }
  }

  prepareOperationsObject(setting: DistributorSettings, value: boolean): DistributorContactOperationsModel {
    return {
      op: 'replace',
      value: value ? 'True' : 'False',
      path: `/details/${setting}`
    };
  }
}
