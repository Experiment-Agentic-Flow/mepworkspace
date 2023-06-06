import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { RequestOptions, EstimateLineItemService, FilterOptions } from '@hcworkspace/takeoff/estimate/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import cloneDeep from 'lodash/cloneDeep';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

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
  isReplaceTakeoffPanelOpen = false;
  duplicateItem: EstimateLineItem;
  itemToReplace: EstimateLineItem;
  selectedEstimateId = null;
  isAnnotationLinkClicked = false;
  isDeleteTakeoffSagaEnabled: boolean = false;
  userId: string;

  @Input() gridStoreKey = 'audit-trail-grid';
  @Input() hasGraphicalTakeoff: boolean;

  @Output() duplicateItemPanelOpenChange = new EventEmitter<boolean>();
  @Output() removeRow = new EventEmitter<any>();
  @Output() selectedItemId = new EventEmitter<string>();
  @Output() onLinkAnnotationClicked = new EventEmitter<{
    isOpen: boolean;
    lineItem: EstimateLineItem;
    isAnnotationDetailsPanelVisible: boolean;
  }>();
  @ViewChild(TakeoffAuditTrailGridComponent) auditTrailGrid: TakeoffAuditTrailGridComponent;

  constructor(private stateService: StateService, private estimateLineItemService: EstimateLineItemService) {}

  ngOnInit() {
    this.currencySymbol$ = this.stateService.currencySymbol$;

    this.isAttachmentsSliderOpened$ = this.stateService.isAttachmentsSliderOpened$;

    this.stateService.selectedEstimateId$
      .pipe(
        takeWhile(() => this.alive),
        filter((selectedEstimateId) => selectedEstimateId != null)
      )
      .subscribe((selectedEstimateId) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          filterOptions: this.filter,
        };
        this.auditTrail = this.estimateLineItemService.getDataSourceConfiguration(this.auditTrail, requestOptions);
      });

      if(!this.hasGraphicalTakeoff) {
        combineLatest([
          this.stateService.isDeleteTakeoffSagaEnabled$,
          this.stateService.selectedEstimateId$,
          this.stateService.userId$,
        ])
          .pipe(
            take(1),
            filter(([isDeleteTakeoffSagaEnabled, ,]) => isDeleteTakeoffSagaEnabled)
          )
          .subscribe(([isDeleteTakeoffSagaEnabled, selectedEstimateId, userId]) => {
            this.isDeleteTakeoffSagaEnabled = isDeleteTakeoffSagaEnabled;
            this.userId = userId;
            this.selectedEstimateId = selectedEstimateId;
            this.stateService.createTakeoffHubConnection(selectedEstimateId, userId);
          });
      }
  }

  onRemoveRow(estimateLineItem) {
    this.removeRow.emit(estimateLineItem);
  }

  onSelectItemId(id: string) {
    this.selectedItemId.emit(id);
  }

  onAuditTrailGridReplaceRowClicked(item: EstimateLineItem) {
    this.itemToReplace = cloneDeep(item);
    this.isReplaceTakeoffPanelOpen = true;
  }

  onAuditTrailGridDuplicateRowClicked(item: EstimateLineItem) {
    this.duplicateItem = cloneDeep(item);
    this.isDuplicateTakeoffPanelOpen = true;
  }

  onDuplicateItemPanelOpenChange(isOpen) {
    this.duplicateItemPanelOpenChange.emit(isOpen);
    if (!isOpen) {
      this.duplicateItem = undefined;
    }
  }

  onShowAttachments(_: any) {
    // add logic to provide estimate line item data to slider panel
    this.stateService.toggleAttachmentsSlider(true);
  }

  onCancelForm() {
    this.stateService.toggleAttachmentsSlider(false);
  }

  ngOnDestroy() {
    if (!this.hasGraphicalTakeoff && this.isDeleteTakeoffSagaEnabled) {
      this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    }

    this.stateService.toggleAttachmentsSlider(false);
    this.alive = false;
  }

  onDuplicationSuccess() {
    this.auditTrailGrid.clearRowSelection();
    this.refreshAuditTrail();
  }

  onReplacementSuccess() {
    this.auditTrailGrid.clearRowSelection();
    this.refreshAuditTrail();
  }

  onAnnotationLinkClicked(linkSnackBarDetails: {
    isOpen: boolean;
    lineItem: EstimateLineItem;
    isAnnotationDetailsPanelVisible: boolean;
  }) {
    this.onLinkAnnotationClicked.emit(linkSnackBarDetails);
  }

  refreshAuditTrail() {
    this.auditTrailGrid.refreshGrid();
  }

  showDuplicateItemPanel(): boolean {
    if (!this.duplicateItem?.isAssembly) {
      return true;
    }
    return false;
  }
}
