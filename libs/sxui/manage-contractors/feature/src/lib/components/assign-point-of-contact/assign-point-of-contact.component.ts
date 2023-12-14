import { Component, OnDestroy, OnInit } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { Contractor, ContractorStatusEnum, UserName } from '@hcworkspace/sxui/manage-contractors/model';
import { Subject } from 'rxjs';
import { skip, takeUntil } from 'rxjs/operators';
import { Paginated } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss'],
})
export class AssignPointOfContactComponent implements OnInit, OnDestroy {
  statusList = ContractorStatusEnum;
  assignPopupData: Contractor;
  users: UserName[];
  seletedUsers = [];
  showSpinner = false
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private manageContractorsFacade: ManageContractorsFacade) { }

  ngOnInit() {
    this.manageContractorsFacade.assignPopupData$.pipe(takeUntil(this.unsubscribe$)).subscribe((res: Contractor) => {
      this.assignPopupData = JSON.parse(JSON.stringify(res));
      this.seletedUsers = res.users.map((data) => data.id);
      this.manageContractorsFacade.loadDistributorContacts(1, 100)
      this.showSpinner = true;
    });

    this.manageContractorsFacade.getDistributorContacts$.pipe(takeUntil(this.unsubscribe$), skip(1)).subscribe((res: Paginated<UserName>) => {
      console.log(res);
      
    })
  }

  updatedUserList(selectedUsers: UserName[]) {
    this.seletedUsers = selectedUsers.map((data) => data.id);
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
}
