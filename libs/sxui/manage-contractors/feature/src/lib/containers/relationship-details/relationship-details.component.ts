import { Component, Input, OnInit } from '@angular/core';
import { ContractorList } from '@hcworkspace/sxui/manage-contractors/model';
import { ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-sxui-contractors-relationship-details',
  templateUrl: './relationship-details.component.html',
  styleUrls: ['./relationship-details.component.scss'],
})
export class RelationshipDetailsComponent implements OnInit {
  readonly translationBaseSelector = 'manageContractors.contractorsListGrid';
  @Input() rowData: ContractorList;

  constructor() {}

  ngOnInit() {}

  relationshipSideModalData: number[] = [0, 1, 2];

  public getImageUrl = (index: number) => {
    const basePath = '/assets/images/';
    switch (index) {
      case 0:
        return basePath + 'user.svg';

      case 1:
        return basePath + 'location.svg';

      case 2:
        return basePath + 'contact.svg';
    }
  };

  public getAccordianHeaderTranslation = (index: number) => {
    switch (index) {
      case 0:
        return 'contractorDetails';

      case 1:
        return 'branchDetails';

      case 2:
        return 'pointofContact';

      default:
        return 'unknown';
    }
  };

  public getStatusColorClass = (status: string) => {
    return 'relationship-details-' + status.replace(/\s/g, "").toLocaleLowerCase();
  };

  public getTranslation = (status: string) => {
    switch (status && status.toLocaleLowerCase()) {
      case ContractorStatusEnum.Approved.toLocaleLowerCase():
        return 'approved';

      case ContractorStatusEnum.Pending.toLocaleLowerCase():
        return 'pending';

      case ContractorStatusEnum.NeedPriceFile.toLocaleLowerCase():
        return 'needPriceFile';

      case ContractorStatusEnum.Rejected.toLocaleLowerCase():
        return 'rejected';

      default:
        return 'unknown';
    }
  };
}
