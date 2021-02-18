import { Drawing, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { Injectable } from '@angular/core';
import { CloseoutFacade, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-export/data-access';
import { Observable } from 'rxjs';
import { PricedItem, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

@Injectable({ providedIn: 'root' })
export class EstimateExportStateService extends StateService {
  allDrawings$: Observable<Drawing[]>;
  closeoutState$: Observable<CloseoutState>;
  pricedItems$: Observable<PricedItem[]>;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private drawingsFacade: DrawingsFacade,
    private summaryFacade: SummaryFacade
  ) {
    super();
    this.allDrawings$ = this.drawingsFacade.allDrawings$;
    this.closeoutState$ = this.closeoutFacade.closeoutState$;
    this.pricedItems$ = this.summaryFacade.pricedItems$;
  }
}
