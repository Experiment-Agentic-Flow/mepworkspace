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
    switch (index) {
      case 0:
        return '/assets/images/user.svg';

      case 1:
        return '/assets/images/location.svg';

      case 2:
        return '/assets/images/contact.svg';

      default:
        return '';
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

  public getClass = (status: string) => {
    const statusValue = status && status.toLocaleLowerCase();
    switch (statusValue) {
      case ContractorStatusEnum.NeedPriceFile.toLocaleLowerCase():
        return 'relationship-details-need-price-file';

      default:
        return 'relationship-details-' + statusValue;
    }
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
