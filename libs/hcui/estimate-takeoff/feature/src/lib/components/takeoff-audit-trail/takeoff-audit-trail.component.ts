import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { RequestOptions, EstimateLineItemService, FilterOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, Observable, BehaviorSubject } from 'rxjs';
import { filter, takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  isAttachmentsSliderOpened$: Observable<boolean>;
  auditTrail: DataSource;
  filter: FilterOptions;
  isDuplicateTakeoffPanelOpen = false;
  duplicateItem: EstimateLineItem;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  shouldDeselectRow = new BehaviorSubject<boolean>(false);

  @Input() hasGraphicalTakeoff: boolean;
  @Input() duplicatePanelTopPosition: string = '39px'; // Position below application menu bar.

  @Output() removeRow = new EventEmitter<any>();

  constructor(private stateService: StateService, private estimateLineItemService: EstimateLineItemService) {}

  ngOnInit() {
    this.currencySymbol$ = this.stateService.currencySymbol$;

    this.isAttachmentsSliderOpened$ = this.stateService.isAttachmentsSliderOpened$;

    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(
        takeWhile(() => this.alive),
        filter(([selectedEstimateId, accessToken]) => selectedEstimateId != null && accessToken != null)
      )
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: this.filter,
        };
        this.auditTrail = this.estimateLineItemService.getDataSourceConfiguration(this.auditTrail, requestOptions);
      });
  }

  onRemoveRow(estimateLineItem) {
    this.removeRow.emit(estimateLineItem);
  }

  onAuditTrailGridDuplicateRowClicked(item: EstimateLineItem) {
    this.duplicateItem = cloneDeep(item);
    this.isDuplicateTakeoffPanelOpen = true;
  }

  onDuplicateItemPanelOpenChange(isOpen) {
    if (!isOpen) {
      this.duplicateItem = undefined;
    }
  }

  onShowAttachments(estimateLineItem) {
    // add logic to provide estimate line item data to slider panel
    this.stateService.toggleAttachmentsSlider(true);
  }

  onCancelForm() {
    this.stateService.toggleAttachmentsSlider(false);
  }

  ngOnDestroy() {
    this.stateService.toggleAttachmentsSlider(false);
    this.alive = false;
  }

  onDuplicationSuccess() {
    this.shouldDeselectRow.next(true);
  }
}
