import { EstimateLineItemPayload } from '@hcworkspace/data-models/estimate-models';
import { takeWhile } from 'rxjs/operators';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'mep-estimate-closeout',
  templateUrl: './estimate-closeout.component.html',
  styleUrls: ['./estimate-closeout.component.scss'],
})
export class EstimateCloseoutComponent implements OnInit, OnDestroy {
  alive = true;

  constructor(private closeoutFacade: CloseoutFacade, private stateService: CloseoutStateService) {}

  ngOnInit(): void {
    // we should probably move this to a resolver service so all the data is fetched before accesing the page
    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimateId) => {
      this.stateService.loadTotalLaborFromEstimateLineItem(selectedEstimateId);
      this.stateService.loadTotalPriceFromEstimateLineItem(selectedEstimateId);
      this.stateService.loadLaborDetailFromEstimateLineItem(selectedEstimateId);
    });

    //labor
    //there is no functionality for the systems breakdowns in ELI as of now
    combineLatest([
      this.stateService.totalLabor$,
      this.stateService.totalPrice$,
      this.stateService.drawingBreakdowns$,
      this.stateService.wbsBreakdowns$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([totalLabor, totalPrice, drawingBreakdowns, wbsBreakdowns]) => {
        const eliPayload: EstimateLineItemPayload = {
          drawingBreakdowns: drawingBreakdowns,
          systemBreakdowns: [],
          totalLabor: totalLabor,
          totalPrice: totalPrice,
          wbsBreakdowns: wbsBreakdowns,
        };

        this.closeoutFacade.loadTotalLaborUsingEstimateLineItemData(eliPayload);
      });

    // general expenses

    //final pricing

    this.closeoutFacade.loadSub();
    this.closeoutFacade.loadTotalLabor();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
