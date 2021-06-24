import { Observable } from 'rxjs';
import { filter, takeWhile } from 'rxjs/operators';
import { CloseoutFacade, BreakdownsPayload, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { combineLatest } from 'rxjs';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import * as _ from 'lodash';
import { diff } from 'deep-object-diff';
import { AptrinsicService } from '@hcworkspace/gainsight';

@Component({
  selector: 'mep-estimate-closeout',
  templateUrl: './estimate-closeout.component.html',
  styleUrls: ['./estimate-closeout.component.scss'],
})
export class EstimateCloseoutComponent implements OnInit, OnDestroy {
  isBusy$: Observable<boolean>;
  labor$ = this.closeoutFacade.labor$;
  breakdown$ = this.closeoutFacade.breakdown$;
  currency$ = this.stateService.currency$;

  alive = true;
  finalPricingState: FinalPricingPayloadModel;
  isOnFinalPricing = false;
  selectedEstimate: Estimate;
  selectedEstimateId: string;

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

  constructor(
    private aptrinsic: AptrinsicService,
    private closeoutFacade: CloseoutFacade,
    private router: Router,
    private stateService: CloseoutStateService
  ) {}

  ngOnInit(): void {
    //HON-10375 this is not triggering when navigating on any new closeout for the first time
    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter((event) => event instanceof NavigationStart)
      )
      .subscribe((navEvent: NavigationEnd) => {
        this.isOnFinalPricing = navEvent.url.includes('final-pricing');
      });

    this.closeoutFacade.loadGeneralExpense();

    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
      this.closeoutFacade.loadTotalLaborFromLineItem(selectedEstimateId);
      this.closeoutFacade.loadTotalPriceFromLineItem(selectedEstimateId);
      this.closeoutFacade.loadLaborDetailFromLineItem(selectedEstimateId);
    });

    combineLatest([
      this.closeoutFacade.lineItemTotalLabor$,
      this.closeoutFacade.lineItemTotalPrice$,
      this.closeoutFacade.lineItemDrawingBreakdowns$,
      this.closeoutFacade.lineItemWbsBreakdowns$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([totalLabor, totalPrice, drawingBreakdowns, wbsBreakdowns]) => {
        totalLabor = totalLabor ?? 0;
        totalPrice = totalPrice ?? 0;
        drawingBreakdowns = drawingBreakdowns ?? [];
        wbsBreakdowns = wbsBreakdowns ?? [];

        const lineItemPayload: BreakdownsPayload = {
          drawingBreakdowns: drawingBreakdowns,
          systemBreakdowns: [],
          totalLabor: totalLabor,
          totalPrice: totalPrice,
          wbsBreakdowns: wbsBreakdowns,
        };

        this.closeoutFacade.loadTotalLaborUsingLineItemData(lineItemPayload);
        this.closeoutFacade.loadFinalPricingUsingLineItemData(this.selectedEstimateId, lineItemPayload);
      });

    // general expenses

    this.closeoutFacade.loadSub();

    combineLatest([this.stateService.allEstimates$, this.closeoutFacade.finalPricing$])
      .pipe(
        takeWhile(() => this.alive),
        filter(([estimates, finalPricing]) => finalPricing != null)
      )
      .subscribe(([estimates, finalPricing]) => {
        this.selectedEstimate = estimates.find((estimate) => estimate.id === finalPricing.estimateId);
      });

    this.isBusy$ = this.closeoutFacade.isBusy$;

    this.closeoutFacade.finalPricing$
      .pipe(
        filter((data) => !!data),
        takeWhile(() => this.alive)
      )
      .subscribe((data) => {
        this.finalPricingPayloadModel = _.cloneDeep(data);
        this.finalPricingState = data;
      });
  }

  exportEstimate() {
    this.stateService.exportEstimate(this.selectedEstimate);
  }

  onDataChange(e) {
    this.aptriniscHandleDataChange(e);
    this.closeoutFacade.updateTotals(this.finalPricingPayloadModel);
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
      this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeTax, {
        [this.aptrinsic.Activity]: 'Final Pricing',
        [this.aptrinsic.Level]: 'Estimate',
        [this.aptrinsic.IsChange]: changed,
        [this.aptrinsic.Value]: e.value,
      });
    }

    if (keys[0] === 'footerOverhead') {
      this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeOverhead, {
        [this.aptrinsic.Activity]: 'Final Pricing',
        [this.aptrinsic.Level]: 'Estimate',
        [this.aptrinsic.IsChange]: changed,
        [this.aptrinsic.Value]: e.value,
      });
    }

    if (keys[0] === 'footerMarkup') {
      this.aptrinsic.aptrinsicTrack(this.aptrinsic.CL_ChangeMarkup, {
        [this.aptrinsic.Activity]: 'Final Pricing',
        [this.aptrinsic.Level]: 'Estimate',
        [this.aptrinsic.IsChange]: changed,
        [this.aptrinsic.Value]: e.value,
      });
    }
  }
}
