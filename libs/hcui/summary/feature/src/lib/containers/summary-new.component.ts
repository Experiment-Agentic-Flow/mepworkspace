import { Component, OnInit } from '@angular/core';
import { PriceUpdateStatus, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss']
})
export class SummaryNewComponent implements OnInit {
  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService) {
    this.showBusy$ = combineLatest([
      this.summaryFacade.summaryLoaded$,
      this.summaryFacade.priceUpdateStatus$,
      this.stateService.isLuckinsPriceUpdatePending$
    ]).pipe(map(([loaded, bdsPriceUpdateStatus, isLuckinsPriceUpdatePending]) =>
      bdsPriceUpdateStatus === PriceUpdateStatus.Pending || isLuckinsPriceUpdatePending || !loaded)
    );
  }

  public showBusy$: Observable<boolean>;
  isEUContent = false;

  ngOnInit() {
    this.stateService.isEUContent$.pipe(take(1)).subscribe(result => {
      this.isEUContent = result;

      if (this.isEUContent) {
        //price update routine for EU content
        this.checkForLuckinsPriceUpdate();
      }
    });
  }

  checkForLuckinsPriceUpdate() {
    combineLatest([this.summaryFacade.summary$, this.stateService.isLuckinsPriceUpdateUndefined$])
      .pipe(filter(([summary, isLuckinsPriceUpdateUndefined]) => summary != null && isLuckinsPriceUpdateUndefined))
      .pipe(take(1))
      .subscribe(() => {
        this.stateService.luckinsCheckForPriceUpdate();
      });
  }
}
