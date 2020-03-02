import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { NewContractPayloadModel, SubContractorGroup, ContractPayloadModel } from '@hcworkspace/data-models/estimate-models';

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

  @Input() subContractorGroupsModels: SubContractorGroup[];
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();
  @Output() beginAdd = new EventEmitter<SubContractorGroup>();
  alive = true;
  subContractorGroupSingle: SubContractorGroup = {
    id: null,
    name: this.translocoService.translate('closeout.subcontractorsTab.addGroup'),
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

  constructor(private closeoutFacade: CloseoutFacade, private translocoService: TranslocoService) { }


  ngOnInit() {
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      if (x) {
        this.contractPayloadModel = x;
      }
    });
  }

  addSubContractorGroupClick() {
    this.contractPayloadModel.groups.push(this.subContractorGroupSingle);
    if (!this.contractPayloadModel.id) {
      this.closeoutFacade.saveSub(this.contractPayloadModel);
    }
    else {
      this.closeoutFacade.updateSub(this.subContractorGroupSingle);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
