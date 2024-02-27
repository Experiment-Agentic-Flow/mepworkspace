import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';
import { Subject, take } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';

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
  userId: string;
  ngUnsubscribe$ = new Subject<void>();

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private translocoService: TranslocoService,
    private estimateStateService: StateService
  ) {}
  ngOnInit(): void {
  }

  ngOnChanges(){
    this.getAllEstimatesAndUserId();

    this.setDataFromPreviousSelectedEstimateOnDuplicate();
  }

  private getAllEstimatesAndUserId() {
    if (this.allEstimates === undefined) {
      this.estimateFacade.allEstimatesInfo$.pipe(takeUntil(this.ngUnsubscribe$)).subscribe((allEstimates) => {
        const estimatesCopy = cloneDeep(allEstimates);
        this.allEstimates = estimatesCopy.sort((a, b) => a.name.localeCompare(b.name));
      });
      this.estimateStateService.userId$.pipe(take(1)).subscribe((userId) => {
        this.userId = userId;
      });
    }
  }

  private setDataFromPreviousSelectedEstimateOnDuplicate() {
    if (this.selectedEstimateForCopy?.id?.length >= 0 && this.selectedEstimateForCopy.name == undefined) {
      const duplicatedEstimate = this.allEstimates.find((element) => element.id === this.selectedEstimateForCopy.id);
      if (duplicatedEstimate) {
        this.selectedEstimateForCopy.name = duplicatedEstimate.name;
      } else {
        //Remove last duplicate id if is deleted from all estimates and select do not copy option
        localStorage.removeItem('lastDuplicateEstimateId-' + this.userId);
        this.selectedEstimateForCopy = <any>{
          name: this.translocoService.translateObject('mepEstimates.estimates.doNotCopy'),
        };
        this.estimateSelectionChanged.emit(this.selectedEstimateForCopy);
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
