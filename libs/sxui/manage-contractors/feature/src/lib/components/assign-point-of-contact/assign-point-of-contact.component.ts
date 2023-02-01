import { Component, ViewEncapsulation } from '@angular/core';
import { OnInit } from '@angular/core';
import { ContractorStatusEnum } from '../../../../../model/src/lib/models/contractor-status.enum';
import { ContractorList } from '../../../../../model/src/lib/models/contractors-list.model';
import mockData from './../../assets/json/mockdata.json';
import { Observable } from 'rxjs';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss'],
})
export class AssignPointOfContactComponent implements OnInit {
  statusList = ContractorStatusEnum;
  selectedStatus = 'Approved';
  contractors: ContractorList[] = mockData.contractorsMockData;
  assignPopupData$: Observable<ContractorList>;
  users = [];
  seletedUsers = [];

  constructor(private manageContractorsFacade: ManageContractorsFacade) {
    this.users = this.contractors[3].users;
    this.users.forEach((user, index) => {
      user['id'] = index + 1;
      user['imageSrc'] = '/assets/images/profile.svg'
    })
  };

  ngOnInit() {
    this.assignPopupData$ = this.manageContractorsFacade.assignPopupData$;
    this.assignPopupData$.subscribe((res: ContractorList) => {
      this.seletedUsers = res.users.map(data => data.id)
    })
  };

  deleteUser() { }
}
