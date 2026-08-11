import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { takeUntil } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { Subject, take } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-select-estimate',
  templateUrl: './select-estimate.component.html',
  styleUrls: ['./select-estimate.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SelectEstimateComponent implements OnInit {
  @ViewChild('estimateSelector') estimateSelector: NgSelectComponent;

  @Input() selectedTemplateEstimate: EstimateInfo;
  @Output() notCopyFromEstimateOptionClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() estimateSelectionChanged: EventEmitter<EstimateInfo> = new EventEmitter();
  allEstimates: EstimateInfo[];
  userId: string;
  ngUnsubscribe$ = new Subject<void>();

  constructor(
    private estimateFacade: HcuiEstimatesFacade,
    private translocoService: TranslocoService,
    private authenticateApi: AuthenticateApi
  ) {}
  ngOnInit(): void {}

  ngOnChanges() {
    this.getAllEstimatesAndUserId();

    this.setDataFromPreviousSelectedEstimateOnCreate();
  }

  private getAllEstimatesAndUserId() {
    if (this.allEstimates === undefined) {
      this.estimateFacade.allEstimatesInfo$.pipe(takeUntil(this.ngUnsubscribe$)).subscribe((allEstimates) => {
        const estimatesCopy = cloneDeep(allEstimates);
        this.allEstimates = estimatesCopy.sort((a, b) => a.name.localeCompare(b.name));
      });
      this.authenticateApi.userId$.pipe(take(1)).subscribe((userId) => {
        this.userId = userId;
      });
    }
  }

  private setDataFromPreviousSelectedEstimateOnCreate() {
    if (this.selectedTemplateEstimate?.id && this.selectedTemplateEstimate.name == null) {
      const templateEstimateInfo = this.allEstimates.find((element) => element.id === this.selectedTemplateEstimate.id);
      if (templateEstimateInfo) {
        this.selectedTemplateEstimate.name = templateEstimateInfo.name;
      } else {
        //Remove last created id if is deleted from all estimates and select do not copy option
        localStorage.removeItem('lastCreatedEstimateId-' + this.userId);
        this.selectedTemplateEstimate = <any>{
          name: this.translocoService.translateObject('mepEstimates.estimates.doNotCopy'),
        };
        this.estimateSelectionChanged.emit(this.selectedTemplateEstimate);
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
