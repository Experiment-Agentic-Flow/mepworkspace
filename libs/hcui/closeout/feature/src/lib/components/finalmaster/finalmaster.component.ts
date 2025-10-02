import { Component, OnInit, OnDestroy, Input, Signal } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { takeWhile } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { diff } from 'deep-object-diff';
import {
  MaterialPricingModel,
  LaborPricingModel,
  RentalEquipmentPricingModel,
  GeneralExpensePricingModel,
  SubContractorsPricingModel,
  QuotesPricingModel
} from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { aptrinsicEvents } from '../../aptrinsic/aptrinsic-events';
import { filter } from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../closeout-flags';

@Component({
  selector: 'mep-finalmaster',
  templateUrl: './finalmaster.component.html',
  styleUrls: ['./finalmaster.component.scss'],
  standalone: false
})
export class FinalmasterComponent implements OnInit, OnDestroy {
  @Input() currencySymbol$: Observable<string>;
  isV2Estimate: boolean;
  readonly quotesEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.DEV_TruEst_Quotes);

  constructor(
    private closeoutFacade: CloseoutFacade,
    private aptrinsic: AptrinsicService,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi
  ) {}
  alive = true;
  materialPricingModel: MaterialPricingModel;
  materialPricingState: MaterialPricingModel;

  laborPricingModel: LaborPricingModel;
  laborPricingState: LaborPricingModel;

  rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  reModelState: RentalEquipmentPricingModel;

  generalExpensePricingModel: GeneralExpensePricingModel;
  geModelState: GeneralExpensePricingModel;

  subContractorsPricingModel: SubContractorsPricingModel;
  subModelState: SubContractorsPricingModel;

  quotesPricingModel: QuotesPricingModel;
  finalquoteState: QuotesPricingModel;

  key: string;
  value: number;
  index: number;
  isInitFinalPricing = false;
  ngOnInit() {
    this.closeoutFacade.finalPricing$.pipe(
      filter((data) => !!data),
      takeWhile(() => this.alive)).subscribe((finalPricing) => {
      //making copy so component values are immutable and redux takes care of state change
      //without the if, page gets f12 errors
        this.materialPricingModel = { ...finalPricing.materialPricing };
        this.laborPricingModel = { ...finalPricing.laborPricing };
        this.rentalEquipmentPricingModel = { ...finalPricing.rentalEquipmentPricing };
        this.generalExpensePricingModel = { ...finalPricing.generalExpensePricing };
        this.subContractorsPricingModel = { ...finalPricing.subContractorsPricing };
        this.quotesPricingModel = { ...finalPricing.quotesPricing };

        this.geModelState = { ...finalPricing.generalExpensePricing };
        this.reModelState = { ...finalPricing.rentalEquipmentPricing };
        this.subModelState = { ...finalPricing.subContractorsPricing };
        this.finalquoteState = { ...finalPricing.quotesPricing };
        this.laborPricingState = { ...finalPricing.laborPricing };
        this.materialPricingState = { ...finalPricing.materialPricing };
        this.isInitFinalPricing = true;

    });

    this.estimatesApi.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  onMaterialChanged(e) {
    this.aptriniscHandleMaterialChange(e);
    this.isV2Estimate ? this.closeoutFacade.updateMaterialUsingLineItemData(e) : this.closeoutFacade.updateMaterial(e);
  }

  onLaborChanged(e) {
    this.aptriniscHandleLaborChange(e);
    this.isV2Estimate ? this.closeoutFacade.updateLaborUsingLineItemData(e) : this.closeoutFacade.updateLabor(e);
  }

  onRentalEquipmentChanged(e: RentalEquipmentPricingModel) {
    this.aptrinsicHandleRentalEquipmentChange(e);
    this.isV2Estimate
      ? this.closeoutFacade.updateRentalEquipmentUsingLineItemData(e)
      : this.closeoutFacade.updateRentalEquipment(e);
  }

  onGeneralExpenseChanged(e) {
    this.aptriniscHandleGeneralExpenseChange(e);
    this.isV2Estimate
      ? this.closeoutFacade.updateGeneralExpenseUsingLineItemData(e)
      : this.closeoutFacade.updateGeneralExpense(e);
  }

  onSubContractorsChanged(e) {
    this.aptrinsicHandleContractorChange(e);
    this.isV2Estimate
      ? this.closeoutFacade.updateSubContractorsUsingLineItemData(e)
      : this.closeoutFacade.updateSubContractors(e);
  }

  onFinalQuotesChanged(e) {
    this.aptrinsicHandleQuotePricingChange(e);
    this.closeoutFacade.updateQuotesPricingModelUsingLineItemData(e)
    // this.isV2Estimate
      // ? this.closeoutFacade.updateQuotesPricingModelUsingLineItemData(e)
      // : this.closeoutFacade.updateQuotesPricing(e);
  }

  //  ** begin aptrinsic

  iterate(obj) {
    if (obj) {
      Object.keys(obj).forEach((key) => {
        const parse = Number(key);

        if (!isNaN(parse)) {
          this.index = parse;
        }
        if (typeof obj[key] === 'object') {
          this.iterate(obj[key]);
        } else {
          this.key = key;
          this.value = obj[key];
        }
      });
    }
  }

  aptriniscHandleMaterialChange(e) {
    var ekp = diff(this.materialPricingState, e);
    this.iterate(ekp);
    if (this.key === 'tax') {
      let changed = true;
      if (this.materialPricingState.tax === 0) {
        changed = false;
      }
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeTax, {
        [aptrinsicEvents.Activity]: 'Material',
        [aptrinsicEvents.Level]: 'Item',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: this.value,
      });
    }
    if (this.key === 'overhead') {
      let changed = true;
      if (this.materialPricingState.overhead === 0) {
        changed = false;
      }
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeOverhead, {
        [aptrinsicEvents.Activity]: 'Material',
        [aptrinsicEvents.Level]: 'Item',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: this.value,
      });
    }
    if (this.key === 'markup') {
      let changed = true;
      if (this.materialPricingState.markup === 0) {
        changed = false;
      }
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeMarkup, {
        [aptrinsicEvents.Activity]: 'Material',
        [aptrinsicEvents.Level]: 'Item',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: this.value,
      });
    }
  }

  aptriniscHandleLaborChange(e) {
    var ekp = diff(this.laborPricingState, e);
    this.iterate(ekp);
    if (this.key === 'tax') {
      let changed = true;
      if (this.laborPricingState.tax === 0) {
        changed = false;
      }
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeTax, {
        [aptrinsicEvents.Activity]: 'Labor',
        [aptrinsicEvents.Level]: 'Item',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: this.value,
      });
    }
    if (this.key === 'overhead') {
      let changed = true;
      if (this.laborPricingState.overhead === 0) {
        changed = false;
      }
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeOverhead, {
        [aptrinsicEvents.Activity]: 'Labor',
        [aptrinsicEvents.Level]: 'Item',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: this.value,
      });
    }
    if (this.key === 'markup') {
      let changed = true;
      if (this.laborPricingState.markup === 0) {
        changed = false;
      }
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeMarkup, {
        [aptrinsicEvents.Activity]: 'Labor',
        [aptrinsicEvents.Level]: 'Item',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: this.value,
      });
    }
  }

  aptrinsicHandleRentalEquipmentChange(e) {
    let changed = true;
    if (this.reModelState.adjustment === 0) {
      changed = false;
    }
    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeAdjustment, {
      [aptrinsicEvents.Activity]: 'Rental Equipment',
      [aptrinsicEvents.Level]: 'Category',
      [aptrinsicEvents.IsChange]: changed,
      [aptrinsicEvents.Value]: e.adjustment,
    });
  }

  aptriniscHandleGeneralExpenseChange(e) {
    let changed = true;
    if (this.geModelState.adjustment === 0) {
      changed = false;
    }
    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeAdjustment, {
      [aptrinsicEvents.Activity]: 'General Expenses',
      [aptrinsicEvents.Level]: 'Category',
      [aptrinsicEvents.IsChange]: changed,
      [aptrinsicEvents.Value]: e.adjustment,
    });
  }

  aptrinsicHandleContractorChange(e) {
    let changed = true;
    if (this.subModelState.adjustment === 0) {
      changed = false;
    }
    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeAdjustment, {
      [aptrinsicEvents.Activity]: 'Subcontractors',
      [aptrinsicEvents.Level]: 'Category',
      [aptrinsicEvents.IsChange]: changed,
      [aptrinsicEvents.Value]: e.adjustment,
    });
  }

  aptrinsicHandleQuotePricingChange(e) {
    let changed = true;
    if (this.quotesPricingModel.adjustment === 0) {
      changed = false;
    }
    this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeAdjustment, {
      [aptrinsicEvents.Activity]: 'Quotes',
      [aptrinsicEvents.Level]: 'Category',
      [aptrinsicEvents.IsChange]: changed,
      [aptrinsicEvents.Value]: e.adjustment,
    });
  }
  //  ** end aptrinsic

  ngOnDestroy() {
    this.alive = false;
  }
}
