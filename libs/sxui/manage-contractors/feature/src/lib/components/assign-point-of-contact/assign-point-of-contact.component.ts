import { Component, OnDestroy } from '@angular/core';
import { OnInit } from '@angular/core';
import { ContractorStatusEnum } from '../../../../../model/src/lib/models/contractor-status.enum';
import { ContractorList } from '../../../../../model/src/lib/models/contractors-list.model';
import mockData from './../../assets/json/mockdata.json';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { UserName } from '@hcworkspace/sxui/manage-contractors/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss'],
})
export class AssignPointOfContactComponent implements OnInit, OnDestroy {
  statusList = ContractorStatusEnum;
  assignPopupData: ContractorList;
  users: UserName[] = mockData.userList;
  seletedUsers = [];
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private manageContractorsFacade: ManageContractorsFacade) { }

  ngOnInit() {
    this.manageContractorsFacade.assignPopupData$.pipe(takeUntil(this.unsubscribe$)).subscribe((res: ContractorList) => {
      this.assignPopupData = res;
      this.seletedUsers = res.users.map((data) => data.id);
    });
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
        return 'needPriceFile';

      case ContractorStatusEnum.Rejected:
        return 'rejected';
    }
  }
}
