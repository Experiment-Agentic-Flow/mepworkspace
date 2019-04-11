import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ContractPayloadModel, CloseoutFacade, SubContractorGroup } from '@hcworkspace/persist';


@Component({
  selector: 'mep-subgrouplist',
  templateUrl: './subgrouplist.component.html',
  styleUrls: ['./subgrouplist.component.scss']
})
export class SubgrouplistComponent implements OnInit {
  @Input() currencyCode: string;
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();
  subAsync = this.closeoutFacade.subGroups$;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {

    //for debugging
    this.subAsync.subscribe(x => {
      const spySub = x;
    });

  }

  footerDataChange(data: SubContractorGroup) {
    this.closeoutFacade.updateSub();
  }

}
