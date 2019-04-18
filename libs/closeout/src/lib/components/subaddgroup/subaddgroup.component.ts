import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { ContractPayloadModel, CloseoutFacade, SubContractorGroup, NewContractPayloadModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-subaddgroup',
  templateUrl: './subaddgroup.component.html',
  styleUrls: ['./subaddgroup.component.scss']
})
export class SubaddgroupComponent implements OnInit {
  contractPayLoadModelAsync = this.closeoutFacade.sub$;

  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>()
  });

  @Input() subContractorGroupsModels: SubContractorGroup[];
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();
  @Output() beginAdd = new EventEmitter<SubContractorGroup>();
  subContractorGroupSingle: SubContractorGroup = {
    id: null,
    name: 'Add Group',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 0,
    calculated: false,
    subContractors: null,
    // subContractors: [
    //   {
    //     id: null,
    //     name: '[Add Quote]',
    //     using: false,
    //     lumpSum: 0,
    //     deleted: false
    //   }
    // ],
    total: 0,
    deleted: false
  }

  constructor(private closeoutFacade: CloseoutFacade) { }


  ngOnInit() {
 
  }

  addSubContractorGroupClick() {
    this.closeoutFacade.updateSub(this.subContractorGroupSingle);
  }


}
