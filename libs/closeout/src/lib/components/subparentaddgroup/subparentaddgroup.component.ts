import { Component, OnInit, Output, EventEmitter, OnDestroy } from '@angular/core';
import { ContractPayloadModel, CloseoutFacade, SubContractorGroup } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subparentaddgroup',
  templateUrl: './subparentaddgroup.component.html',
  styleUrls: ['./subparentaddgroup.component.scss']
})
export class SubparentaddgroupComponent implements OnInit, OnDestroy {
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  subAsync = this.closeoutFacade.subGroups$;
  contractPayloadModel: ContractPayloadModel;
  alive = true;
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();



  newSubContractorGroup: SubContractorGroup[];
  subContractorGroupSingle:SubContractorGroup = {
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
  }

  addSubContractorGroup() {
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.newSubContractorGroup.push(this.subContractorGroupSingle);
      x.groups = this.newSubContractorGroup;
      this.contractPayloadModel = x;
    });

    this.saveSubContractor.emit(this.contractPayloadModel);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
