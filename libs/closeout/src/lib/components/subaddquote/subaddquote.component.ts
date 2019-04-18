import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SubContractorGroup, ContractPayloadModel, SubContractor, NewContractPayloadModel, CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-subaddquote',
  templateUrl: './subaddquote.component.html',
  styleUrls: ['./subaddquote.component.scss']
})
export class SubaddquoteComponent implements OnInit {
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>()
  });
  @Input() subContractorGroupModel: SubContractorGroup;
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();

  newSubContractor: SubContractor[] = new Array<SubContractor>();
  subContractorsSingle: SubContractor =
    {
      id: null,
      name: 'Add Quote',
      using: false,
      lumpSum: 0,
      deleted: false, 
      active: false
    };
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    
  }

  addSubContractor() {
    this.closeoutFacade.updateQuote(this.subContractorsSingle);
  }

   
}
