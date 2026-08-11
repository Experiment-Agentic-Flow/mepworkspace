import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import {
  CloseoutFacade,
  ContractPayloadModel,
  NewContractPayloadModel,
  SubContractorGroup,
} from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subaddgroup',
  templateUrl: './subaddgroup.component.html',
  styleUrls: ['./subaddgroup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubaddgroupComponent implements OnInit, OnDestroy {
  savingSub$ = this.closeoutFacade.savingSub$;
  savingSub = false;
  contractPayLoadModel$ = this.closeoutFacade.sub$;
  readonly costAllocationFilter = { filterByCostCategory: 'Subcontractor' };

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
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit() {
    this.savingSub$.pipe(takeWhile(() => this.alive)).subscribe((savingSub) => (this.savingSub = savingSub));

    this.contractPayLoadModel$.pipe(takeWhile(() => this.alive)).subscribe((sub) => {
      if (sub) {
        this.contractPayloadModel = sub;
      }
    });

    this.estimatesApi.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate?.id;
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  addSubContractorGroupClick() {
    const newContractPayloadModel = { ...this.contractPayloadModel };
    const newGroups = [...newContractPayloadModel.groups];
    newGroups.push(this.subContractorGroupSingle);
    newContractPayloadModel.groups = newGroups;
    this.contractPayloadModel = newContractPayloadModel;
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
