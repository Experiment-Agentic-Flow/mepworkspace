import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  signal,
  Signal,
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
import { cloneDeep } from 'lodash';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { Guid } from 'guid-typescript';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-takeoff-audit-trail',
  templateUrl: './takeoff-audit-trail.component.html',
  styleUrls: ['./takeoff-audit-trail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class TakeoffAuditTrailComponent implements OnInit, OnDestroy {
  alive = true;
  currencySymbol$: Observable<string>;
  auditTrail: DataSource;
  filter: FilterOptions;
  isReplaceTakeoffPanelOpen = false;
  isReplaceAssemblyDialogOpen = false;
  isEditAssemblyTakeoffPanelOpen = signal(false);
  editItem: EstimateLineItem;
  itemToReplace: EstimateLineItem;
  assemblyToReplace: EstimateLineItem;
  selectedEstimateId = null;
  isAnnotationLinkClicked = false;
  userId: string;
  useSummaryTotalCountForItemCount = false;
  isMultipleDuplicateItemsPopUpVisible = false;
  isChangeWorkBreakdownsPopUpVisible = false;
  isTypicalsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_Typicals);
  isDxLoaderReplacementEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DxLoaderReplacement);
  transactionId: string = Guid.create().toString();
  private coreTakeoffFacade = inject(CoreTakeoffFacade);

  @Input() hasGraphicalTakeoff: boolean;
  @Output() selectedItemId = new EventEmitter<string>();

  @ViewChild(TakeoffAuditTrailGridComponent) auditTrailGrid: TakeoffAuditTrailGridComponent;

  constructor(
    private estimateLineItemService: EstimateLineItemService,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private typicalsApi: TypicalsApi,
    private takeoffFacade: EstimateTakeoffFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private estimatesApi: EstimatesApi,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private authenticateApi: AuthenticateApi
  ) {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe((result) => {
      this.isEditAssemblyTakeoffPanelOpen.set(false);
    });

    this.coreTakeoffFacade.takeoffSaved$.pipe(takeUntilDestroyed()).subscribe((result) => {
      this.reloadAuditTrail();
    });
  }

  ngOnInit() {
    this.currencySymbol$ = this.hcuiEstimatesApi.currencySymbol$;

    this.estimatesApi.selectedEstimateId$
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

        if (this.isDxLoaderReplacementEnabled()) {
          this.useSummaryTotalCountForItemCount = false;
          this.auditTrail = this.estimateLineItemService.getAuditTrailDataSource(selectedEstimateId);
        } else {
          this.useSummaryTotalCountForItemCount = true;
          this.auditTrail = this.estimateLineItemService.getDataSourceConfiguration(this.auditTrail, requestOptions);
        }
      });

    if (!this.hasGraphicalTakeoff) {
      combineLatest([this.estimatesApi.selectedEstimateId$, this.authenticateApi.userId$])
        .pipe(take(1))
        .subscribe(([selectedEstimateId, userId]) => {
          this.userId = userId;
          this.selectedEstimateId = selectedEstimateId;
          this.takeoffOrchestratorApi.createTakeoffHubConnection(selectedEstimateId, userId, this.transactionId);
        });
    }

    combineLatest([this.typicalsApi.isTypicalSuccessfullyCreated$, this.typicalsApi.isTypicalSuccessfullyUpdated$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([isTypicalCreated, isTypicalUpdated]) => {
        if (this.isTypicalsEnabled() && (isTypicalCreated || isTypicalUpdated)) {
          this.typicalsApi.resetTypical();
          this.reloadAuditTrail();
        }
      });

    this.typicalsApi.itemsSuccesfullyAddedToTypical$
      .pipe(takeWhile(() => this.alive))
      .subscribe((itemsAddedToTypical) => {
        if (this.isTypicalsEnabled() && itemsAddedToTypical) {
          this.typicalsApi.resetTypical();
          this.reloadAuditTrail();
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

  onReplaceItemPanelClosed() {
    this.isReplaceTakeoffPanelOpen = false;
    this.itemToReplace = null;
  }

  onAuditTrailGridReplaceAssemblyClicked(assembly: EstimateLineItem) {
    this.assemblyToReplace = cloneDeep(assembly);
    this.isReplaceAssemblyDialogOpen = true;
  }

  onReplaceAssemblyDialogClosed() {
    this.isReplaceAssemblyDialogOpen = false;
    this.assemblyToReplace = null;
  }

  onMultipleDuplicateItemsPopUpVisible(isVisible: boolean) {
    this.isMultipleDuplicateItemsPopUpVisible = isVisible;
  }

  onChangeWorkBreakdownsPopUpVisible(isVisible: boolean) {
    this.isChangeWorkBreakdownsPopUpVisible = isVisible;
  }

  onAuditTrailGridEditRowClicked(item: EstimateLineItem) {
    this.editItem = cloneDeep(item);
    this.isEditAssemblyTakeoffPanelOpen.set(true);
  }

  ngOnDestroy() {
    if (!this.hasGraphicalTakeoff) {
      this.takeoffOrchestratorApi.disconnectTakeoffHub(this.selectedEstimateId, this.userId, this.transactionId);
    }

    this.alive = false;
  }

  onDuplicationSuccess() {
    this.reloadAuditTrail();
    this.takeoffFacade.resetIsDuplicatedSuccessfully();
  }

  refreshAuditTrail() {
    this.auditTrailGrid.refreshGrid();
  }

  reloadAuditTrail() {
    this.auditTrailGrid.reloadGrid();
  }

  onWbsUpdateSuccess() {
    this.reloadAuditTrail();
    this.takeoffFacade.resetIsUpdatedWbsSuccessfully();
  }

  onReplacementSuccess() {
    // Reload the grid to fetch the updated item data
    this.reloadAuditTrail();
    // Clear the itemToReplace reference to prevent stale data
    this.itemToReplace = null;
    this.assemblyToReplace = null;
    // Clear grid selection to force fresh data on next replace
    this.auditTrailGrid.clearRowSelection();
  }
}
