import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { SubContractorGroup, ContractPayloadModel, SubContractor, NewContractPayloadModel, CloseoutFacade } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subaddquote',
  templateUrl: './subaddquote.component.html',
  styleUrls: ['./subaddquote.component.scss']
})
export class SubaddquoteComponent implements OnInit, OnDestroy {
  alive = true;
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>()
  });
  @Input() subContractorGroupModel: SubContractorGroup;
  //@Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();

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
    //fetch the existing model in state
    //used to see if we have subContractors/quotes yet
    //to route to save vs update
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      if (x) {
        this.contractPayloadModel = x;
      }
    });
  }

  addSubContractor() {
    this.subContractorGroupModel.subContractors.push(this.subContractorsSingle);
    const subContractorGroupModelIndex = this.contractPayloadModel.groups.findIndex(x => x.id === this.subContractorGroupModel.id)
    this.contractPayloadModel.groups[subContractorGroupModelIndex] = this.subContractorGroupModel;
    
    //if only one subContractor, we're creating a subContractor
    //and need context to which subcontractorgroup to add
    //the subcontractor/quote to
    if (this.subContractorGroupModel.subContractors.length === 1) {
      this.closeoutFacade.saveSub(this.contractPayloadModel);
    }
    else {
      this.closeoutFacade.updateQuote(this.subContractorsSingle);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
