import { Component, Input, OnInit } from '@angular/core';
import { ContractorList } from '@hcworkspace/sxui/manage-contractors/model';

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
  backgroundColor: string;
  color: string;

  constructor() {}

  ngOnInit() {
    this.getStatusColorCodes(this.rowData?.status);
  }

  relationshipSideModalData: any[] = [{index:0},{index:1},{index:2}];

  getStatusColorCodes(status: string) {
    if (status == 'Approved') {
      this.backgroundColor = BorderColor.Approved;
      this.color = TextColor.Approved;
    } else if (status == 'Pending') {
      this.backgroundColor = BorderColor.Pending;
      this.color = TextColor.Pending;
    } else if (status == 'Need Price File') {
      this.backgroundColor = BorderColor.NeedPriceFile;
      this.color = TextColor.NeedPriceFile;
    } else {
      this.backgroundColor = BorderColor.Rejected;
      this.color = TextColor.Rejected;
    }
  }
}
