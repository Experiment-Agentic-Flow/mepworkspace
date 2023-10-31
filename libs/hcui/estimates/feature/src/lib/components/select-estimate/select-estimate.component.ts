import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { take } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-select-estimate',
  templateUrl: './select-estimate.component.html',
  styleUrls: ['./select-estimate.component.scss'],
})
export class SelectEstimateComponent implements OnInit {

  @ViewChild('estimateSelector') estimateSelector: NgSelectComponent;

  @Input() selectedEstimateForCopy: Estimate;
  @Output() notCopyFromEstimateOptionClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() estimateSelectionChanged: EventEmitter<Estimate> = new EventEmitter();
  allEstimates: Estimate[];

  constructor(private estimateFacade: HcuiEstimatesFacade) { }
  ngOnInit(): void {
    this.estimateFacade.allEstimates$
      .pipe(take(1))
      .subscribe((allEstimates) => {
        const estimatesCopy = cloneDeep(allEstimates);
        this.allEstimates = estimatesCopy.sort((a, b) => a.name.localeCompare(b.name));;
      });
  }

  onEstimateSelectionChanged(event) {
    this.estimateSelectionChanged.emit(event);
  }

  onDoNotCopyFromEstimateOptionClicked() {
    this.notCopyFromEstimateOptionClicked.emit();
    this.estimateSelector.close();
  }
}
