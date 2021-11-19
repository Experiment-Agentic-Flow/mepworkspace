import { takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Component, OnInit, Output, EventEmitter, OnDestroy, Input } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import {
  ContractPayloadModel,
  NewContractPayloadModel,
  SubContractorGroup,
} from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-subaddgroup',
  templateUrl: './subaddgroup.component.html',
  styleUrls: ['./subaddgroup.component.scss'],
})
export class SubaddgroupComponent implements OnInit, OnDestroy {
  savingSub$ = this.closeoutFacade.savingSub$;
  savingSub = false;
  contractPayLoadModel$ = this.closeoutFacade.sub$;

  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>(),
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
    deleted: false,
  };
  isV2Estimate: boolean;
  estimateId: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoService: TranslocoService,
    private estimatesFacade: EstimatesFacade
  ) {}

  ngOnInit() {
    this.savingSub$.pipe(takeWhile(() => this.alive)).subscribe((savingSub) => (this.savingSub = savingSub));

    this.contractPayLoadModel$.pipe(takeWhile(() => this.alive)).subscribe((sub) => {
      if (sub) {
        this.contractPayloadModel = sub;
      }
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate?.id;
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  addSubContractorGroupClick() {
    this.contractPayloadModel.groups.push(this.subContractorGroupSingle);
    this.contractPayloadModel.estimateId = this.estimateId;

    if (!this.savingSub && !this.contractPayloadModel.id) {
      this.isV2Estimate
        ? this.closeoutFacade.saveSubUsingLineItemData(this.contractPayloadModel)
        : this.closeoutFacade.saveSub(this.contractPayloadModel);
    } else {
      // Only update if subcontract record has been created
      if (this.contractPayloadModel.id) {
        this.isV2Estimate
          ? this.closeoutFacade.updateSubUsingLineItemData(this.subContractorGroupSingle, this.estimateId)
          : this.closeoutFacade.updateSub(this.subContractorGroupSingle);
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
