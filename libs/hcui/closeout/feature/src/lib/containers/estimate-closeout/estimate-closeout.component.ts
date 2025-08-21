import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import {
  BreakdownType,
  BreakdownsPayload,
  CloseoutFacade,
  FinalPricingPayloadModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimateExportApi } from '@hcworkspace/hcui/estimate-export/api';
import { ReportsApi } from '@hcworkspace/hcui/shared/reports/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { diff } from 'deep-object-diff';
import { cloneDeep } from 'lodash';
import { Observable, combineLatest } from 'rxjs';
import { filter, startWith, takeWhile } from 'rxjs/operators';
import { aptrinsicEvents } from '../../aptrinsic/aptrinsic-events';

@Component({
  selector: 'mep-estimate-closeout',
  templateUrl: './estimate-closeout.component.html',
  styleUrls: ['./estimate-closeout.component.scss'],
  standalone: false,
})
export class EstimateCloseoutComponent implements OnInit, OnDestroy {
  private readonly aptrinsic = inject(AptrinsicService);
  private readonly router = inject(Router);
  private readonly reportsApi = inject(ReportsApi);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly hcuiEstimateExportApi = inject(HcuiEstimateExportApi);
  public readonly closeoutFacade = inject(CloseoutFacade);

  isBusy$: Observable<boolean>;
  labor$ = this.closeoutFacade.labor$;
  breakdown$ = this.closeoutFacade.breakdown$;
  currency$ = this.estimatesApi.currency$;

  alive = true;
  finalPricingState: FinalPricingPayloadModel;
  isOnFinalPricing = false;
  isOnQuotes = false;
  selectedEstimate: Estimate;
  selectedEstimateId: string;
  supportedQuotationCategories: { wbsCategory: BreakdownType; productId: string }[];

  private _finalPricingPayloadModel: FinalPricingPayloadModel;

  set finalPricingPayloadModel(value: FinalPricingPayloadModel) {
    if (!this._finalPricingPayloadModel || this._finalPricingPayloadModel === undefined) {
      this._finalPricingPayloadModel = value;
    } else {
      if (this._finalPricingPayloadModel) {
        this._finalPricingPayloadModel.id = value.id;
        this._finalPricingPayloadModel.footerProjectTotal = value.footerProjectTotal;
      }
    }
  }
  get finalPricingPayloadModel() {
    return this._finalPricingPayloadModel;
  }

  constructor() {
    this.initializeSupportedQuotationCategories();

    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter((event) => event instanceof NavigationEnd),
        startWith(this.router)
      )
      .subscribe((navEvent: NavigationEnd) => {
        this.isOnQuotes = navEvent.url.includes('quotes');
        this.isOnFinalPricing = navEvent.url.includes('final-pricing');
      });
  }

  ngOnInit(): void {
    this.estimatesApi.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
      this.closeoutFacade.loadTotalLaborAndTotalPriceFromLineItem(selectedEstimateId);
      this.closeoutFacade.loadLaborDetailFromLineItem(selectedEstimateId);
    });

    combineLatest([this.closeoutFacade.lineItemTotalLaborAndTotalPrice$, this.closeoutFacade.lineItemBreakdowns$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([lineItemTotalLaborAndTotalPrice, lineItemBreakdowns]) => {
        let totalLabor = lineItemTotalLaborAndTotalPrice.totalLabor ?? 0;
        let totalPrice = lineItemTotalLaborAndTotalPrice.totalPrice ?? 0;
        let drawingBreakdowns = lineItemBreakdowns.drawingBreakdowns ?? [];
        let wbsBreakdowns = lineItemBreakdowns.wbsBreakdowns ?? [];

        const lineItemPayload: BreakdownsPayload = {
          drawingBreakdowns: drawingBreakdowns,
          systemBreakdowns: [],
          totalLabor: totalLabor,
          totalPrice: totalPrice,
          wbsBreakdowns: wbsBreakdowns,
        };

        this.closeoutFacade.loadTotalLaborUsingLineItemData(lineItemPayload);
        this.closeoutFacade.loadFinalPricingUsingLineItemData(this.selectedEstimateId, lineItemPayload);
        this.closeoutFacade.loadBreakdownUsingLineItemData(lineItemPayload, this.selectedEstimateId);
      });

    this.estimatesApi.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((estimate) => {
      this.selectedEstimate = estimate;
    });

    this.isBusy$ = this.closeoutFacade.isBusy$;

    this.closeoutFacade.finalPricing$
      .pipe(
        filter((data) => !!data),
        takeWhile(() => this.alive)
      )
      .subscribe((data) => {
        this.finalPricingPayloadModel = cloneDeep(data);
        this.finalPricingState = data;
      });
  }
  exportEstimate() {
    this.hcuiEstimateExportApi.exportEstimate(this.selectedEstimate);
  }

  generateQuotation(wbsCategory: string) {
    // this is done because the final pricing payload model gets reset in state when the user navigates to the reports page
    this.reportsApi.setCloseoutFinalPrice(this.finalPricingPayloadModel.footerProjectTotal);

    this.router.navigate(['/quotation'], { queryParams: { type: wbsCategory } });
  }

  onDataChange(e) {
    this.aptriniscHandleDataChange(e);
    this.closeoutFacade.updateTotalsUsingLineItemData(this.finalPricingPayloadModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

  ngOnDestroy() {
    this.closeoutFacade.resetFinalPricing();
    this.alive = false;
  }

  aptriniscHandleDataChange(e) {
    let changed = true;
    if (e.previousValue === 0) {
      changed = false;
    }

    const ekp = diff(this.finalPricingState, this.finalPricingPayloadModel);
    const keys = Object.keys(ekp);

    if (keys[0] === 'footerTax') {
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeTax, {
        [aptrinsicEvents.Activity]: 'Final Pricing',
        [aptrinsicEvents.Level]: 'Estimate',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: e.value,
      });
    }

    if (keys[0] === 'footerOverhead') {
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeOverhead, {
        [aptrinsicEvents.Activity]: 'Final Pricing',
        [aptrinsicEvents.Level]: 'Estimate',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: e.value,
      });
    }

    if (keys[0] === 'footerMarkup') {
      this.aptrinsic.aptrinsicTrack(aptrinsicEvents.CL_ChangeMarkup, {
        [aptrinsicEvents.Activity]: 'Final Pricing',
        [aptrinsicEvents.Level]: 'Estimate',
        [aptrinsicEvents.IsChange]: changed,
        [aptrinsicEvents.Value]: e.value,
      });
    }
  }

  private initializeSupportedQuotationCategories() {
    this.supportedQuotationCategories = [
      { wbsCategory: BreakdownType.WorkBreakdown4, productId: 'finalPricingGenerateQuotationByAreaButton' },
      { wbsCategory: BreakdownType.WorkBreakdown2, productId: 'finalPricingGenerateQuotationBySystemButton' },
    ];
  }
}
