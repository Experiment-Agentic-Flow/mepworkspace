import { takeWhile } from 'rxjs/operators';
import { CloseoutFacade, BreakdownsPayload } from '@hcworkspace/hcui/closeout/data-access';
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
      this.closeoutFacade.loadTotalLaborFromLineItem(selectedEstimateId);
      this.closeoutFacade.loadTotalPriceFromLineItem(selectedEstimateId);
      this.closeoutFacade.loadLaborDetailFromLineItem(selectedEstimateId);
    });

    //labor
    //there is no functionality for the systems breakdowns in ELI as of now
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

        const eliPayload: BreakdownsPayload = {
          drawingBreakdowns: drawingBreakdowns,
          systemBreakdowns: [],
          totalLabor: totalLabor,
          totalPrice: totalPrice,
          wbsBreakdowns: wbsBreakdowns,
        };

        this.closeoutFacade.loadTotalLaborUsingLineItemData(eliPayload);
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
