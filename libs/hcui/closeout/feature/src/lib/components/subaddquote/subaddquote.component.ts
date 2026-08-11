import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  CloseoutFacade,
  NewContractPayloadModel,
  SubContractor,
  SubContractorGroup,
} from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subaddquote',
  templateUrl: './subaddquote.component.html',
  styleUrls: ['./subaddquote.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubaddquoteComponent implements OnInit, OnDestroy {
  alive = true;
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  contractPayloadModel: NewContractPayloadModel = new NewContractPayloadModel({
    id: null,
    estimateId: null,
    groups: new Array<SubContractorGroup>(),
  });
  @Input() subContractorGroupModel: SubContractorGroup;

  newSubContractor: SubContractor[] = new Array<SubContractor>();
  subContractorsSingle: SubContractor = {
    id: null,
    name: this.translocoService.translate('closeout.subcontractorsTab.addQuote'),
    using: false,
    lumpSum: 0,
    deleted: false,
    active: false,
  };
  isV2Estimate: boolean;
  estimateId: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit() {
    //fetch the existing model in state
    //used to see if we have subContractors/quotes yet
    //to route to save vs update
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe((x) => {
      if (x) {
        this.contractPayloadModel = x;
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

  addSubContractor() {
    this.subContractorGroupModel.subContractors.push(this.subContractorsSingle);
    this.closeoutFacade.updateSubPayloadState(this.contractPayloadModel, this.subContractorGroupModel, this.estimateId);

    //if only one subContractor, we're creating a subContractor
    //and need context to which subcontractorgroup to add
    //the subcontractor/quote to
    if (this.subContractorGroupModel.subContractors.length === 1) {
      this.isV2Estimate
        ? this.closeoutFacade.saveSubUsingLineItemData(this.contractPayloadModel)
        : this.closeoutFacade.saveSub(this.contractPayloadModel);
    } else {
      this.isV2Estimate
        ? this.closeoutFacade.updateQuoteUsingLineItemData(this.subContractorsSingle, this.estimateId)
        : this.closeoutFacade.updateQuote(this.subContractorsSingle);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
