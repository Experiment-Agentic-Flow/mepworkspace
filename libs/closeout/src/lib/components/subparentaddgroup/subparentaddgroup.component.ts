import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { ContractPayloadModel, CloseoutFacade, SubContractorGroup, NewContractPayloadModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subparentaddgroup',
  templateUrl: './subparentaddgroup.component.html',
  styleUrls: ['./subparentaddgroup.component.scss']
})
export class SubparentaddgroupComponent implements OnInit, OnDestroy {
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
 
  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>()
  });
  alive = true;
  @Input() subContractorGroupsModels: SubContractorGroup[];
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();

  subContractorGroupSingle: SubContractorGroup = {
    id: null,
    name: '[Add New Sub Contractor Group]',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 0,
    calculated: false,
    subContractors: [
      {
        id: null,
        name: '[Add New Sub Contractor]',
        using: false,
        lumpSum: 0,
        deleted: false
      }
    ],
    total: 0,
    deleted: false
  }

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.contractPayloadModel = x;
    });

  
  }


  addSubContractorGroupClick() {
    this.contractPayloadModel.groups.push(this.subContractorGroupSingle);
    this.saveSubContractor.emit(this.contractPayloadModel);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
