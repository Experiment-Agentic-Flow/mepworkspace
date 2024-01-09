import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  AssignPopupRequest,
  Contractor,
  ContractorStatusEnum,
  DistributorContactModel
} from '@hcworkspace/sxui/manage-contractors/model';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss']
})
export class AssignPointOfContactComponent implements OnInit, OnDestroy {
  statusList = ContractorStatusEnum;
  assignPopupData: Contractor;
  users: DistributorContactModel[] = [];
  assignedContactsCopy: DistributorContactModel[] = [];
  selectedUsers: DistributorContactModel[] = [];
  selectedUsersIds: number[] = [];
  showSpinner = false;
  defaultPageSize = 100;
  paginationConfig = {
    page: 1,
    pageSize: this.defaultPageSize
  };
  @Output() assignPointsOfContact = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();

  get isNewlyAddedContacts(): DistributorContactModel[] {
    return this.selectedUsers.filter((user) => {
      return !this.assignedContactsCopy.some((assignedUser) => assignedUser.id === user.id);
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
        if (distributorContacts === null) return;

        if (this.paginationConfig.pageSize < distributorUsers?.totalItems) {
          this.paginationConfig.pageSize = distributorUsers.totalItems;
          this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);

          return;
        }

        this.users = distributorUsers?.items || [];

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

    this.manageContractorsFacade.isLoadDistributorUsersFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((error) => {
      this.showSpinner = false;
      this.toastService.error(error.errorMessage, null,
        1200);
    });

    this.manageContractorsFacade.isUpdateDistributorContactsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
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

  updatedUserList(selectedUsers: DistributorContactModel[]) {
    this.selectedUsersIds = selectedUsers.map((data) => data.id);
    this.selectedUsers = [...selectedUsers];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    this.resetDistributorContactsData();
  }

  resetDistributorContactsData(): void {
    this.manageContractorsFacade.resetDistributorContactsData();
  }

  getStatusClass(status: string) {
    switch (status) {
      case ContractorStatusEnum.Approved:
        return 'approved';

      case ContractorStatusEnum.Pending:
        return 'pending';

      case ContractorStatusEnum.NeedPriceFile:
        return 'pricefile';

      case ContractorStatusEnum.Rejected:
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
    const addedUsers = this.isNewlyAddedContacts;

    this.showSpinner = true;
    
    if (addedUsers.length) {
      addedUsers.forEach((value, index) => {
          this.manageContractorsFacade.updateDistributorContacts(addedUsers[index], this.assignPopupData.relationshipId);
        }
      );
    }
  }
}
