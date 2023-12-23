import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  AssignPopupRequest,
  Contractor,
  ContractorStatusEnum,
  Relationship,
  UserName
} from '@hcworkspace/sxui/manage-contractors/model';
import { combineLatest, Subject } from 'rxjs';
import { skip, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss']
})
export class AssignPointOfContactComponent implements OnInit, OnDestroy {
  statusList = ContractorStatusEnum;
  assignPopupData: Contractor;
  users: UserName[];
  selectedUsers = [];
  showSpinner = false;
  defaultPageSize = 1;
  paginationConfig = {
    page: 1,
    pageSize: this.defaultPageSize
  };
  @Output() assignPointsOfContact = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();
  private distributorId: string;

  constructor(private manageContractorsFacade: ManageContractorsFacade, private translocoService: TranslocoService, private toastService: MepToastService) {
  }

  ngOnInit() {
    combineLatest([this.manageContractorsFacade.getAllRelationships$, this.manageContractorsFacade.assignPopupData$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([relationships, assignPopupData]) => {
        this.assignPopupData = JSON.parse(JSON.stringify(assignPopupData));
        this.selectedUsers = assignPopupData.users.map((data) => data.id);

        this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);
        this.manageContractorsFacade.loadDistributorContacts(this.paginationConfig.page, this.paginationConfig.pageSize, assignPopupData.relationshipId);
        this.distributorId = this.getDistributorId(assignPopupData.relationshipId, relationships);
        this.showSpinner = true;
      });

    this.manageContractorsFacade.getDistributorUsers$.pipe(takeUntil(this.unsubscribe$), skip(1)).subscribe((res) => {
      if (this.paginationConfig.pageSize < res.totalItems) {
        this.paginationConfig.pageSize = res.totalItems;
        this.manageContractorsFacade.loadDistributorUsers(this.paginationConfig.page, this.paginationConfig.pageSize);

        return;
      }

      this.users = res.items;
      this.showSpinner = false;
      this.paginationConfig.pageSize = this.defaultPageSize;
      this.manageContractorsFacade.getDistributorContacts$;
    });

    this.manageContractorsFacade.isLoadDistributorUsersFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((error) => {
      this.showSpinner = false;
      this.toastService.error(error.errorMessage);
    });

    this.manageContractorsFacade.isUpdateDistributorContactsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.toastService.success('Update successful');
    });

    this.manageContractorsFacade.isUpdateDistributorContactsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.toastService.error('Update Failure');
    });

    this.manageContractorsFacade.getDistributorContacts$.pipe(takeUntil(this.unsubscribe$), skip(1)).subscribe((res) => {
    });
  }

  getDistributorId(relationshipId: string, relationships: Paginated<Relationship>): string {
    const { items } = relationships;

    return items.find((item: Relationship) => item.relationship?.id === relationshipId)?.relationship?.distributor?.id;
  }

  updatedUserList(selectedUsers: UserName[]) {
    this.selectedUsers = selectedUsers.map((data) => data.id);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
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
    this.showSpinner = false;

    this.manageContractorsFacade.updateDistributorContacts(this.selectedUsers, this.assignPopupData.relationshipId, this.distributorId);
  }

}
