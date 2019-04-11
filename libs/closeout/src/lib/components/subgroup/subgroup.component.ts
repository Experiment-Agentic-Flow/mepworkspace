import { Component, OnInit, Input } from '@angular/core';
import { ContractPayloadModel, SubContractorGroup } from '@hcworkspace/persist';


@Component({
  selector: 'mep-subgroup',
  templateUrl: './subgroup.component.html',
  styleUrls: ['./subgroup.component.scss']
})
export class SubgroupComponent implements OnInit {
  @Input() subCategory: SubContractorGroup;
  constructor() { }

  ngOnInit() {

     //for debugging
      const subCategorySpy = this.subCategory;
  }

 

}
