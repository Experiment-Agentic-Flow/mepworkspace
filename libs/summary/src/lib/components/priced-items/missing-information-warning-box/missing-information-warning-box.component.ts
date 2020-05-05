import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { SummaryFacade } from '../../../+state/summary.facade';
import { Observable, combineLatest } from 'rxjs';
import { map, distinct, filter, count, mergeMap, take } from 'rxjs/operators';

@Component({
  selector: 'mep-missing-information-warning-box',
  templateUrl: './missing-information-warning-box.component.html',
  styleUrls: ['./missing-information-warning-box.component.scss']
})
export class MissingInformationWarningBoxComponent implements OnInit {

  constructor(private summaryFacade: SummaryFacade) { }

  missingNetPriceCount$: Observable<number>;
  missingLaborCount$: Observable<number>;
  showWarning$: Observable<boolean>;
  isShowingAllItems = true;

  ngOnInit() {
    this.missingNetPriceCount$ = this.summaryFacade.pricedItems$.pipe(
      // map(items => items.reduce((acc, item) => item.netPrice ? acc : acc + 1, 0))
      take(1),
      mergeMap(items => items),
      filter(item => !item.netPrice),
      distinct(x => x.fittingId + x.size),
      count()
    );

    this.missingLaborCount$ = this.summaryFacade.pricedItems$.pipe(
      // map(items => items.reduce((acc, item) => item.laborHours ? acc : acc + 1, 0))
      take(1),
      mergeMap(items => items),
      filter(item => !item.laborHours),
      distinct(x => x.fittingId + x.size),
      count()
    );

    this.showWarning$ = combineLatest([this.missingNetPriceCount$, this.missingLaborCount$]).pipe(
      map(([missingNetPriceCount, missingLaborCount]) => missingNetPriceCount > 0 || missingLaborCount > 0)
    );
  }

  @Output()
  showItemsClicked: EventEmitter<void> = new EventEmitter<void>();

  @Output()
  showAllItemsClicked: EventEmitter<void> = new EventEmitter<void>();

  onShowItemsClicked() {
    this.isShowingAllItems = false;
    this.showItemsClicked.emit();
  }

  onShowAllItemsClicked() {
    this.isShowingAllItems = true;
    this.showAllItemsClicked.emit();
  }
}
