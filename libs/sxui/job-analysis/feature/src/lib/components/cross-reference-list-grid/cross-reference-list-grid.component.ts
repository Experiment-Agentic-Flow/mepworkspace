import { Component, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { JobAnalysisFacade } from '../../../../../data-access/src/lib/+state/job-analysis.facade';
import { PriceRequestDetails, CrossReferencePopUp } from '@hcworkspace/sxui/job-analysis/model';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-cross-reference-list-grid',
  templateUrl: './cross-reference-list-grid.component.html',
  styleUrls: ['./cross-reference-list-grid.component.scss']
})
export class CrossReferenceListGridComponent implements OnInit {

  isCrossReferencePopupVisible$: Observable<boolean>;
  crossReferencePopupData: PriceRequestDetails
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private jobAnalysisFacade: JobAnalysisFacade) {
    this.isCrossReferencePopupVisible$ = this.jobAnalysisFacade.isCrossReferencePopupVisible$;
  }

  ngOnInit(): void {
    this.jobAnalysisFacade.crossReferencePopupData$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res: PriceRequestDetails) => {
        this.crossReferencePopupData = res;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }


  onCrossReferencePopUpClose() {
    const crossRefPopupRequest: CrossReferencePopUp = {
      flag: false,
      data: null
    };
    this.jobAnalysisFacade.closeCrossReferencePopUp(crossRefPopupRequest);
  }

}
