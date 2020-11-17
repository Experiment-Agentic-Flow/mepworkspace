import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { NewContractPayloadModel, SubContractorGroup, ContractPayloadModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-subaddgroup',
  templateUrl: './subaddgroup.component.html',
  styleUrls: ['./subaddgroup.component.scss']
})
export class SubaddgroupComponent implements OnInit, OnDestroy {
  loadingSub$ = this.closeoutFacade.loadingSub$;
  loadingSub = false;
  contractPayLoadModel$ = this.closeoutFacade.sub$;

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
    total: 0,
    deleted: false
  }

  constructor(private closeoutFacade: CloseoutFacade, private translocoService: TranslocoService) { }

  ngOnInit() {
    this.loadingSub$.pipe(takeWhile(() => this.alive)).subscribe(loadingSub => this.loadingSub = loadingSub);

    this.contractPayLoadModel$.pipe(takeWhile(() => this.alive)).subscribe(sub => {
      if (sub) {
        this.contractPayloadModel = sub;
      }
    });
  }

  addSubContractorGroupClick() {
    this.contractPayloadModel.groups.push(this.subContractorGroupSingle);
    if (!this.loadingSub && !this.contractPayloadModel.id) {
      this.closeoutFacade.saveSub(this.contractPayloadModel);
    }
    else {
      // Only update if subcontract record has been created
      if (this.contractPayloadModel.id) {
        this.closeoutFacade.updateSub(this.subContractorGroupSingle);
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
