import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { ContractorStatusEnum } from '../../../../../model/src/lib/models/contractor-status.enum';
import { ContractorList } from '../../../../../model/src/lib/models/contractors-list.model';
import mockData from './../../assets/json/mockdata.json';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { UserName } from '@hcworkspace/sxui/manage-contractors/model';
@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss'],
})
export class AssignPointOfContactComponent implements OnInit {
  statusList = ContractorStatusEnum;
  assignPopupData: ContractorList;
  users: UserName[] = mockData.userList;
  seletedUsers = [];

  constructor(private manageContractorsFacade: ManageContractorsFacade) {}

  ngOnInit() {
    this.manageContractorsFacade.assignPopupData$.subscribe((res: ContractorList) => {
      this.assignPopupData = res;
      this.seletedUsers = res.users.map((data) => data.id);
    });
  }

  deleteUser(id: number) {
    this.seletedUsers = this.seletedUsers.filter((data) => data != id);
  }
}
