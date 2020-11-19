import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, distinct, filter, count, mergeMap, take, finalize } from 'rxjs/operators';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

@Component({
  selector: 'mep-missing-information-warning-box',
  templateUrl: './missing-information-warning-box.component.html',
  styleUrls: ['./missing-information-warning-box.component.scss']
})
export class MissingInformationWarningBoxComponent implements OnInit {

  @Output()
  showItemsClicked: EventEmitter<void> = new EventEmitter<void>();

  @Output()
  showAllItemsClicked: EventEmitter<void> = new EventEmitter<void>();

  
  constructor(private summaryFacade: SummaryFacade) { }

  missingNetPriceCount$: Observable<number>;
  missingLaborCount$: Observable<number>;
  showWarning$: Observable<boolean>;
  isShowingAllItems = true;

  ngOnInit() {
    this.setupObservables();
  }

  private setupObservables() {
    this.missingNetPriceCount$ = this.summaryFacade.pricedItems$.pipe(
      take(1),
      mergeMap(items => items),
      filter(item => !item.netPrice),
      distinct(x => x.fittingId + x.size),
      count(),
      finalize(() => this.setupObservables())
    );

    this.missingLaborCount$ = this.summaryFacade.pricedItems$.pipe(
      take(1),
      mergeMap(items => items),
      filter(item => !item.laborHours),
      distinct(x => x.fittingId + x.size),
      count(),
      finalize(() => this.setupObservables())
    );

    this.showWarning$ = combineLatest([this.missingNetPriceCount$, this.missingLaborCount$]).pipe(
      map(([missingNetPriceCount, missingLaborCount]) => missingNetPriceCount > 0 || missingLaborCount > 0)
    );
  }

  onShowItemsClicked() {
    this.isShowingAllItems = false;
    this.showItemsClicked.emit();
  }

  onShowAllItemsClicked() {
    this.isShowingAllItems = true;
    this.showAllItemsClicked.emit();
  }
}
