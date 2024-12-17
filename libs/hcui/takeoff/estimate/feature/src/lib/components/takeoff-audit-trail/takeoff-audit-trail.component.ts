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
import {
  RequestOptions,
  EstimateLineItemService,
  FilterOptions,
  EstimateTakeoffFacade,
} from '@hcworkspace/takeoff/estimate/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import { cloneDeep } from 'lodash';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';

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
  isEditTakeoffPanelOpen = false;
  duplicateItem: EstimateLineItem;
  editItem: EstimateLineItem;
  itemToReplace: EstimateLineItem;
  selectedEstimateId = null;
  isAnnotationLinkClicked = false;
  userId: string;
  isMultipleDuplicateItemsPopUpVisible = false;

  @Input() gridStoreKey = 'audit-trail-grid';
  @Input() hasGraphicalTakeoff: boolean;

  @Output() duplicateItemPanelOpenChange = new EventEmitter<boolean>();
  @Output() selectedItemId = new EventEmitter<string>();
  @ViewChild(TakeoffAuditTrailGridComponent) auditTrailGrid: TakeoffAuditTrailGridComponent;

  constructor(
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private typicalsApi: TypicalsApi,
    private takeoffFacade: EstimateTakeoffFacade
  ) {}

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

    if (!this.hasGraphicalTakeoff) {
      combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
        .pipe(take(1))
        .subscribe(([selectedEstimateId, userId]) => {
          this.userId = userId;
          this.selectedEstimateId = selectedEstimateId;
          this.takeoffOrchestratorApi.createTakeoffHubConnection(selectedEstimateId, userId);
        });
    }

    combineLatest([
      this.stateService.isTypicalsEnabled$,
      this.typicalsApi.isTypicalSuccessfullyCreated$,
      this.typicalsApi.isTypicalSuccessfullyUpdated$,
    ])
      .pipe(
        takeWhile(() => this.alive),
        filter(([isTypicalsFeatureEnabled, _]) => isTypicalsFeatureEnabled)
      )
      .subscribe(([_, isTypicalCreated, isTypicalUpdated]) => {
        if (isTypicalCreated || isTypicalUpdated) {
          this.typicalsApi.resetTypical();
          this.refreshAuditTrail();
        }
      });

    combineLatest([this.stateService.isTypicalsEnabled$, this.typicalsApi.itemsSuccesfullyAddedToTypical$])
      .pipe(
        takeWhile(() => this.alive),
        filter(([isTypicalsFeatureEnabled, _]) => isTypicalsFeatureEnabled)
      )
      .subscribe(([_, itemsAddedToTypical]) => {
        if (itemsAddedToTypical) {
          this.typicalsApi.resetTypical();
          this.refreshAuditTrail();
        }
      });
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

  onMultipleDuplicateItemsPopUpVisible(isVisible: boolean) {
    this.isMultipleDuplicateItemsPopUpVisible = isVisible;
  }

  onAuditTrailGridEditRowClicked(item: EstimateLineItem) {
    this.editItem = cloneDeep(item);
    this.isEditTakeoffPanelOpen = true;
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
    if (!this.hasGraphicalTakeoff) {
      this.takeoffOrchestratorApi.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    }

    this.stateService.toggleAttachmentsSlider(false);
    this.alive = false;
  }

  onDuplicationSuccess() {    
    this.auditTrailGrid.clearRowSelection();
    this.refreshAuditTrail();
    this.takeoffFacade.resetDuplicateSuccessfully();
  }

  onReplacementSuccess() {
    this.auditTrailGrid.clearRowSelection();
    this.refreshAuditTrail();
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
