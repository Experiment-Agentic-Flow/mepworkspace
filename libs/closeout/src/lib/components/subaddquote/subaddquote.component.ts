import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { SubContractorGroup, ContractPayloadModel, SubContractor, NewContractPayloadModel, CloseoutFacade } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subaddquote',
  templateUrl: './subaddquote.component.html',
  styleUrls: ['./subaddquote.component.scss']
})
export class SubaddquoteComponent implements OnInit, OnDestroy {
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  alive = true;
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
      name: '[Add New Sub Contractor]',
      using: false,
      lumpSum: 0,
      deleted: false
    };
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.contractPayloadModel = x

    });
  }

  addSubContractor() {
    this.subContractorGroupModel.subContractors.push(this.subContractorsSingle);
    const subContractorGroupModelIndex = this.contractPayloadModel.groups.findIndex(x => x.id === this.subContractorGroupModel.id)
    this.contractPayloadModel.groups[subContractorGroupModelIndex] = this.subContractorGroupModel;
    this.saveSubContractor.emit(this.contractPayloadModel);
  }
  ngOnDestroy() {
    this.alive = false;
  }
}
