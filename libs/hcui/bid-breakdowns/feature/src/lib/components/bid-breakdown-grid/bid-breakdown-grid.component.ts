import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, OnInit, TemplateRef, ViewChild, computed, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import {
  ManageViewComponent,
  StateService,
  ViewOptionsComponent,
  ViewSelectorComponent,
} from '@hcworkspace/shared/estimating/grid-views/feature';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MEPGridComponent, MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule } from '@jsverse/transloco';
import { filter, take } from 'rxjs/operators';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { BidBreakdownExportService } from '../../services/bid-breakdown-export.service';

@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    ManageViewComponent,
    ViewOptionsComponent,
    ViewSelectorComponent,
  ],
  providers: [
    BidBreakdownGridConfig,
    BidBreakdownGridColumnDefinition,
    { provide: StateService, useExisting: GridViewsApi },
  ],
})
export class BidBreakdownGridComponent implements OnInit, AfterViewInit {
  data = input<BidBreakdownView[]>([]);

  @ViewChild(MEPGridComponent) mepGrid!: MEPGridComponent;
  @ViewChild('noDataMessageTemplate', { static: true }) noDataMessageTemplate?: TemplateRef<any>;
  @ViewChild('viewSelectorTemplate', { static: true }) viewSelectorTemplate: TemplateRef<void>;
  @ViewChild('viewOptionsTemplate', { static: true }) viewOptionsTemplate: TemplateRef<void>;
  @ViewChild('downloadBidBreakdownTemplate', { static: true }) downloadBidBreakdownTemplate: TemplateRef<void>;

  private readonly gridConfig = inject(BidBreakdownGridConfig);
  private readonly exportService = inject(BidBreakdownExportService);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly gridViewsApi = inject(GridViewsApi);
  private readonly destroyRef = inject(DestroyRef);

  private readonly selectedEstimateName = computed(() => this.estimatesApi.selectedEstimate()?.name ?? '');
  private readonly bidBreakdownName = computed(
    () => this.bidBreakdownFacade.selectedBidBreakdownDefinition()?.name ?? ''
  );

  gridOptions!: MEPGridOptions;
  currentGridState: any = null;
  private _isLoadingView = false;

  private readonly defaultView: View = {
    id: 'bid-breakdown-default',
    name: 'All Columns',
    gridConfig: null,
    isDefaultView: true,
  };

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(
      this.noDataMessageTemplate,
      this.downloadBidBreakdownTemplate,
      this.viewSelectorTemplate,
      this.viewOptionsTemplate
    );
    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customLoad: () => this.gridViewsApi.loadSelectedViewGridConfig(),
      customSave: (state: any) => this.onGridStateChange(state),
    };
    this.gridOptions.dataSource = this.data();
    this.initGridViews();
  }

  ngAfterViewInit(): void {
    this.gridViewsApi.selectedView$
      .pipe(takeUntilDestroyed(this.destroyRef), filter((view) => !!view))
      .subscribe((view) => {
        this.applyViewToGrid(view);
      });

    this.gridViewsApi.isGridViewUpdated$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((updated) => !!updated)
      )
      .subscribe(() => {
        this.gridViewsApi.setGridEdited(false);
      });
  }

  onExportClick(): void {
    if (!this.mepGrid?.dxGrid?.instance) {
      return;
    }

    this.exportService.exportGrid({
      gridInstance: this.mepGrid.dxGrid.instance,
      estimateName: this.selectedEstimateName(),
      bidBreakdownName: this.bidBreakdownName(),
      currencySymbol: this.gridOptions.currencySymbol,
    });
  }

  onSaveViewChanges(): void {
    this.gridViewsApi.selectedView$.pipe(take(1)).subscribe((selectedView) => {
      if (selectedView && !selectedView.isDefaultView && this.currentGridState != null) {
        this.gridViewsApi.updateMepGridView(selectedView.id, 'value', {
          gridConfig: this.currentGridState,
          hiddenColumnsInfo: selectedView.inactiveColumnsInfo ?? [],
        });
      }
    });
  }

  onDiscardViewChanges(): void {
    this.gridViewsApi.selectedView$.pipe(take(1)).subscribe((selectedView) => {
      if (selectedView) {
        this.applyViewToGrid(selectedView);
      }
    });
  }

  private initGridViews(): void {
    this.gridViewsApi.setDefaultView(this.defaultView);
    this.gridViewsApi.checkApplicationSettingsGroupExists();
    this.gridViewsApi.getAllMepGridViews();
  }

  private applyViewToGrid(view: View): void {
    if (!this.mepGrid?.dxGrid?.instance) return;
    this._isLoadingView = true;
    this.mepGrid.dxGrid.instance.state(view.gridConfig ?? null);
    this.gridViewsApi.setGridEdited(false);
  }

  private onGridStateChange(state: any): void {
    if (this._isLoadingView) {
      this._isLoadingView = false;
      return;
    }
    this.currentGridState = state;
    this.gridViewsApi.setGridEdited(true);
  }
}
