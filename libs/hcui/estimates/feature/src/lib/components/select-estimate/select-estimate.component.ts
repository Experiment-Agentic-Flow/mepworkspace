import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-select-estimate',
  templateUrl: './select-estimate.component.html',
  styleUrls: ['./select-estimate.component.scss'],
})
export class SelectEstimateComponent implements OnInit {

  @ViewChild('estimateSelector') estimateSelector: NgSelectComponent;

  @Input() selectedEstimateForCopy: EstimateInfo;
  @Output() notCopyFromEstimateOptionClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() estimateSelectionChanged: EventEmitter<EstimateInfo> = new EventEmitter();
  allEstimates: EstimateInfo[];

  ngUnsubscribe$ = new Subject<void>();

  constructor(private estimateFacade: HcuiEstimatesFacade) { }
  ngOnInit(): void {
    this.estimateFacade.allEstimatesInfo$
      .pipe(takeUntil(this.ngUnsubscribe$))
      .subscribe((allEstimates) => {
        const estimatesCopy = cloneDeep(allEstimates);
        this.allEstimates = estimatesCopy.sort((a, b) => a.name.localeCompare(b.name));
      });
  }

  ngOnChanges() {
    if (this.selectedEstimateForCopy?.id?.length >= 0 && this.selectedEstimateForCopy.name == '') {
        const duplicatedEstimate = this.allEstimates.find(element => element.id === this.selectedEstimateForCopy.id)
        if (duplicatedEstimate) {
          this.selectedEstimateForCopy.name = duplicatedEstimate.name
        }
    }
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe$.next();
    this.ngUnsubscribe$.complete();
  }

  onEstimateSelectionChanged(event) {
    this.estimateSelectionChanged.emit(event);
  }

  onDoNotCopyFromEstimateOptionClicked() {
    this.notCopyFromEstimateOptionClicked.emit();
    this.estimateSelector.close();
  }
}
