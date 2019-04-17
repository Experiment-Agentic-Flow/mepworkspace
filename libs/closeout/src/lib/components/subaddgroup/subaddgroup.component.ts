import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { ContractPayloadModel, CloseoutFacade, SubContractorGroup, NewContractPayloadModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subaddgroup',
  templateUrl: './subaddgroup.component.html',
  styleUrls: ['./subaddgroup.component.scss']
})
export class SubaddgroupComponent implements OnInit, OnDestroy {
  contractPayLoadModelAsync = this.closeoutFacade.sub$;

  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>()
  });
  alive = true;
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

  // ngOnInit() {
  //   this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
  //     if(x){ 
  //     this.contractPayloadModel = x;
  //     }
  //   });

  
  // }


  // addSubContractorGroupClick() {
  //   this.contractPayloadModel.groups.push(this.subContractorGroupSingle);
  //   this.saveSubContractor.emit(this.contractPayloadModel); 
  //   this.closeoutFacade.subGroups$.subscribe(x => {
  //     if(x[x.length - 1].name === 'Add Group' && x[x.length - 1].id != null ){ 
  //       this.beginAdd.emit(x[x.length - 1]);  
  //     }
  //     });
 
  // }
  ngOnInit() {
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      if(x){ 
      this.contractPayloadModel = x;
      }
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
