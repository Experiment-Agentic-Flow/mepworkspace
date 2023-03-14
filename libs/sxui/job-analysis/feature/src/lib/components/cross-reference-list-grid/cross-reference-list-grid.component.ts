import { Component, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { JobAnalysisFacade } from '../../../../../data-access/src/lib/+state/job-analysis.facade';
import { PriceRequestDetails, CrossReferencePopUp } from '@hcworkspace/sxui/job-analysis/model';
import { takeUntil } from 'rxjs/operators';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Component({
  selector: 'mep-cross-reference-list-grid',
  templateUrl: './cross-reference-list-grid.component.html',
  styleUrls: ['./cross-reference-list-grid.component.scss']
})
export class CrossReferenceListGridComponent implements OnInit {

  isCrossReferencePopUpVisible$: Observable<boolean>;
  crossReferencePopUpData: PriceRequestDetails
  private readonly unsubscribe$ = new Subject<void>();
  isAddItemView:boolean = false;

  constructor(private jobAnalysisFacade: JobAnalysisFacade) {
    this.isCrossReferencePopUpVisible$ = this.jobAnalysisFacade.isCrossReferencePopUpVisible$;
  }

  ngOnInit(): void {
    this.jobAnalysisFacade.crossReferencePopUpData$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res: PriceRequestDetails) => {
        this.crossReferencePopUpData = res;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  showAddItemView(value: boolean): void {
    this.isAddItemView=true;
  }

  onCrossReferencePopUpClose() {
    const crossRefPopupRequest: CrossReferencePopUp = {
      flag: false,
      data: null
    };
    this.jobAnalysisFacade.closeCrossReferencePopUp(crossRefPopupRequest);
  }
}
