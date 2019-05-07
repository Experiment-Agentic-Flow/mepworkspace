import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { SummaryFacade } from '../../../+state/summary.facade';
import { Observable, combineLatest } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Component({
  selector: 'mep-missing-information-warning-box',
  templateUrl: './missing-information-warning-box.component.html',
  styleUrls: ['./missing-information-warning-box.component.scss']
})
export class MissingInformationWarningBoxComponent implements OnInit {

  constructor(summaryFacade: SummaryFacade) {
    this.missingNetPriceCount$ = summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((acc, item) => item.netPrice ? acc : acc + 1, 0))
    );

    this.missingLaborCount$ = summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((acc, item) => item.laborHours ? acc : acc + 1, 0))
    );

    this.showWarning$ = combineLatest(this.missingNetPriceCount$, this.missingLaborCount$).pipe(
      map(([missingNetPriceCount, missingLaborCount]) => missingNetPriceCount > 0 || missingLaborCount > 0)
    );
  }

  missingNetPriceCount$: Observable<number>;
  missingLaborCount$: Observable<number>;
  showWarning$: Observable<boolean>;

  @Output()
  showItemsClicked: EventEmitter<void> = new EventEmitter<void>();

  ngOnInit() {
  }
}
