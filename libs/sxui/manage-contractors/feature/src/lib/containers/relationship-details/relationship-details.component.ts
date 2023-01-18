import { Component, Input, OnInit } from '@angular/core';
import { ContractorList } from '@hcworkspace/sxui/manage-contractors/model';
import { ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

enum TextColor {
  Approved = '#006638',
  Pending = '#e49325',
  NeedPriceFile = '#252a2e',
  Rejected = '#ab1f26',
}

enum BorderColor {
  Approved = '#e0eccf',
  Pending = '#fff5e4',
  NeedPriceFile = '#cbcdd6',
  Rejected = '#fbd4d7',
}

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

  relationshipSideModalData: number[] = [0,1,2];

  public getImageUrl = (index: number) => {
    switch(index) {
      case 0:
        return '/assets/images/user.svg';

      case 1:
        return '/assets/images/location.svg';

      case 2:
        return '/assets/images/contact.svg';

      default:
        return '';
    };
  };

  public getAccordianHeaderTranslation = (index: number) => {
    switch(index) {
      case 0:
        return 'contractorDetails';

      case 1:
        return 'branchDetails';

      case 2:
        return 'pointofContact';

      default:
        return 'unknown';
    };
  };

  public getTranslation = (status: string) => {
    switch(status && status.toLocaleLowerCase()) {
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
    };
  };

  public getTextColor = (status: string) => {
    switch(status && status.toLocaleLowerCase()) {
      case ContractorStatusEnum.Approved.toLocaleLowerCase():
        return TextColor.Approved;

      case ContractorStatusEnum.Pending.toLocaleLowerCase():
        return TextColor.Pending;

      case ContractorStatusEnum.NeedPriceFile.toLocaleLowerCase():
        return TextColor.NeedPriceFile;

      case ContractorStatusEnum.Rejected.toLocaleLowerCase():
        return TextColor.Rejected;
    };
  };

  public getColor = (status: string) => {
    switch(status && status.toLocaleLowerCase()) {
      case ContractorStatusEnum.Approved.toLocaleLowerCase():
        return BorderColor.Approved;

      case ContractorStatusEnum.Pending.toLocaleLowerCase():
        return BorderColor.Pending;

      case ContractorStatusEnum.NeedPriceFile.toLocaleLowerCase():
        return BorderColor.NeedPriceFile;

      case ContractorStatusEnum.Rejected.toLocaleLowerCase():
        return BorderColor.Rejected;
    };
  };
}
