import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  Signal,
  TemplateRef,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import {
  ManageViewComponent,
  ViewOptionsComponent,
  ViewSelectorComponent,
} from '@hcworkspace/shared/estimating/grid-views/feature';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import {
  BidBreakdown,
  BidBreakdownGridLayoutSettings,
  BidBreakdownView,
  IBidBreakdownColumnOrder,
  IBidBreakdownColumnWidth,
  IBidBreakdownSortDescriptor,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { createEmptyBidBreakdownGridLayoutSettings } from '../../util/bid-breakdown-grid-layout.util';
import { Router, RouterLink } from '@angular/router';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { filter, take } from 'rxjs/operators';
import { BidBreakdownGridColumnDefinition } from './configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownGridConfig } from './configuration/bid-breakdown-grid-config';
import { BidBreakdownExportService } from '../../services/bid-breakdown-export.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../../util/bid-breakdown-route-paths';
import { createExpandRowManager } from '../../util/expand-rows.util';
import { BidBreakdownHierarchyGridComponent } from '../bid-breakdown-hierarchy-grid/bid-breakdown-hierarchy-grid.component';

@Component({
  selector: 'mep-bid-breakdown-grid',
  templateUrl: './bid-breakdown-grid.component.html',
  styleUrls: ['./bid-breakdown-grid.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    ManageViewComponent,
    ViewOptionsComponent,
    ViewSelectorComponent,
    BidBreakdownHierarchyGridComponent,
  ],
  providers: [BidBreakdownGridConfig, BidBreakdownGridColumnDefinition],
})
export class BidBreakdownGridComponent implements OnInit {
  readonly gridId = 'bid-breakdown-grid';

  bidBreakdowns = input<BidBreakdown[]>([]);

  private readonly mepGrid = viewChild(MEPGridComponent);

  @ViewChild('noDataMessageTemplate', { static: true }) noDataMessageTemplate?: TemplateRef<unknown>;
  @ViewChild('viewSelectorTemplate', { static: true }) viewSelectorTemplate!: TemplateRef<void>;
  @ViewChild('viewOptionsTemplate', { static: true }) viewOptionsTemplate!: TemplateRef<void>;
  @ViewChild('downloadBidBreakdownTemplate', { static: true }) downloadBidBreakdownTemplate!: TemplateRef<void>;

  private readonly gridConfig = inject(BidBreakdownGridConfig);
  private readonly exportService = inject(BidBreakdownExportService);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly bidBreakdownFacade = inject(BidBreakdownFacade);
  private readonly gridViewsApi = inject(GridViewsApi);
  private readonly router = inject(Router);

  // Pre-computed per-grid signals — must be initialised in class body (injection context)
  private readonly selectedViewSig: Signal<View | undefined> = this.gridViewsApi.selectedView(this.gridId);
  private readonly isGridViewUpdatedSig: Signal<boolean> = this.gridViewsApi.isGridViewUpdated(this.gridId);

  private readonly selectedEstimateName = computed(() => this.estimatesApi.selectedEstimate()?.name ?? '');
  private readonly bidBreakdownName = computed(
    () => this.bidBreakdownFacade.selectedBidBreakdownDefinition()?.name ?? ''
  );

  gridOptions!: MEPGridOptions;
  readonly currentGridState = signal<unknown | null>(null);
  readonly gridLayoutSettings = signal<BidBreakdownGridLayoutSettings>(createEmptyBidBreakdownGridLayoutSettings());

  allHierarchyData: BidBreakdownView[] = [];
  readonly globalExpandedIds = new Set<string>();
  private readonly expandRowManager = createExpandRowManager(this.globalExpandedIds);
  private isApplyingView = false;
  private appliedViewId: string | null = null;
  private appliedGrid: MEPGridComponent | undefined;
  private appliedGridConfig: unknown;

  constructor() {
    // Applies the selected view when the active view changes or the grid instance is recreated.
    effect(() => {
      const view = this.selectedViewSig();
      const grid = this.mepGrid();

      if (!view || !grid?.dxGrid?.instance || this.isAppliedViewUnchanged(view, grid)) {
        return;
      }

      this.applyViewToGrid(view, grid);
    });

    // Shows a success toast when an existing view update completes.
    effect(() => {
      if (!this.isGridViewUpdatedSig()) {
        return;
      }

      const selectedView = this.selectedViewSig();
      if (!selectedView || selectedView.isDefaultView) {
        this.gridViewsApi.setIsGridUpdated(false, this.gridId);
        return;
      }

      const message = this.translocoService.translate('gridViewsFeature.createView.successMessage', {
        viewName: selectedView.name,
      });
      this.toastService.success(message);
      this.gridViewsApi.setGridEdited(false);
      this.gridViewsApi.setIsGridUpdated(false, this.gridId);
    });
  }

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(
      this.noDataMessageTemplate,
      this.downloadBidBreakdownTemplate,
      this.viewSelectorTemplate,
      this.viewOptionsTemplate,
      () => this.gridViewsApi.loadSelectedViewGridConfig(this.gridId),
      (state: unknown) => this.currentGridState.set(state)
    );

    this.gridOptions.onContentReady = (e: any) => {
      const wasApplyingView = this.isApplyingView;
      this.isApplyingView = false;

      // Snapshot column widths on first render, or re-snapshot after a view was applied
      // (view switch / discard / delete), so child detail grids inherit the restored widths.
      if (wasApplyingView || !this.gridLayoutSettings().columnWidths.length) {
        this.snapshotColumnWidths(e.component);
      }
      // Snapshot column order so child detail grids inherit the current column arrangement
      this.snapshotColumnOrder(e.component);
      // Capture initial sort state (e.g. from a restored view) so child grids inherit it
      this.extractSortState(e.component);
    };
    this.gridOptions.onOptionChanged = (e: any) => {
      if (e.name === 'columns' && !this.isApplyingView) {
        this.gridViewsApi.setGridEdited(true);
      }
      // Propagate column widths to all rendered child detail grids when any column is resized
      if (/^columns\[\d+\]\.width$/.test(e.fullName ?? '') && e.component) {
        this.snapshotColumnWidths(e.component);
      }
      // Propagate column order to all rendered child detail grids when any column is reordered
      if (/^columns\[\d+\]\.visibleIndex$/.test(e.fullName ?? '') && e.component) {
        this.snapshotColumnOrder(e.component);
      }
      // Propagate sort state to child hierarchy grids
      if (/^columns\[\d+\]\.sort(Order|Index)$/.test(e.fullName ?? '') && e.component) {
        this.extractSortState(e.component);
      }
    };
    this.initGridViews();
    this.allHierarchyData = this.bidBreakdowns().map((bidBreakdown) => this.toDefinitionView(bidBreakdown));

    this.gridOptions.dataSource = this.allHierarchyData.filter((row) => row.parentId === null);
    this.gridOptions.onRowPrepared = (event) => this.onRowPrepared(event, this.allHierarchyData);
    this.gridOptions.onRowExpanded = this.expandRowManager.onRowExpanded;
    this.gridOptions.onRowCollapsed = this.expandRowManager.onRowCollapsed;
  }

  onRowPrepared(e: any, allData: BidBreakdownView[]): void {
    if (e.rowType === 'data') {
      const hasChildren = allData.some((child) => child.parentId === e.data.id);
      //Remove the expand/collapse icon for rows that have no children
      if (!hasChildren) {
        e.rowElement.querySelector('.dx-command-expand')?.firstChild?.classList.remove('dx-datagrid-group-closed');
        e.rowElement.querySelector('.dx-command-expand')?.classList?.remove('dx-datagrid-expand');
      }
      // Bold parent rows (rows that have children). The lowest level (no children) stays normal.
      e.rowElement.classList.toggle('bid-breakdown-parent-row', hasChildren);
    }
  }

  onExportClick(): void {
    const grid = this.mepGrid();
    if (!grid?.dxGrid?.instance) {
      return;
    }
    this.exportService.exportGrid({
      gridInstance: grid.dxGrid.instance,
      estimateName: this.selectedEstimateName(),
      bidBreakdownName: this.bidBreakdownName(),
      currencySymbol: this.gridOptions.currencySymbol,
      columns: this.gridOptions.columns,
      allHierarchyData: this.allHierarchyData,
    });
  }

  onSaveViewChanges(): void {
    const selectedView = this.selectedViewSig();
    if (selectedView && !selectedView.isDefaultView && this.currentGridState() != null) {
      this.gridViewsApi.updateGridView(
        selectedView.id,
        'Value',
        {
          gridConfig: this.currentGridState(),
          inactiveColumnsInfo: selectedView.inactiveColumnsInfo ?? [],
        },
        this.gridId
      );
    }
  }

  onDiscardViewChanges(): void {
    const selectedView = this.selectedViewSig();
    const grid = this.mepGrid();

    if (selectedView && grid?.dxGrid?.instance) {
      this.applyViewToGrid(selectedView, grid);
    }
  }

  private initGridViews(): void {
    const defaultView = this.gridConfig.getDefaultView();
    this.gridViewsApi.setDefaultView(defaultView, this.gridId);
    this.gridViewsApi.checkApplicationSettingsGroupExists(this.gridId);

    this.gridViewsApi
      .isApplicationSettingsGroupExists$(this.gridId)
      .pipe(
        filter((exists): exists is boolean => exists !== undefined),
        take(1)
      )
      .subscribe((exists) => {
        if (exists) {
          this.gridViewsApi.getAllGridViews(this.gridId);
        } else {
          this.gridViewsApi.setSelectedView(defaultView, this.gridId);
        }
      });
  }

  private applyViewToGrid(view: View, grid: MEPGridComponent): void {
    this.appliedViewId = view.id;
    this.appliedGrid = grid;
    this.appliedGridConfig = view.gridConfig;
    this.isApplyingView = true;
    grid.dxGrid.instance.state(view.gridConfig ?? null);
    this.gridViewsApi.setGridEdited(false);
  }

  private isAppliedViewUnchanged(view: View, grid: MEPGridComponent): boolean {
    return this.appliedViewId === view.id && this.appliedGrid === grid && this.appliedGridConfig === view.gridConfig;
  }

  private patchGridLayout(partial: Partial<BidBreakdownGridLayoutSettings>): void {
    this.gridLayoutSettings.update((layout) => ({ ...layout, ...partial }));
  }

  private snapshotColumnWidths(gridInstance: any): void {
    const columnWidths: IBidBreakdownColumnWidth[] = (gridInstance.getVisibleColumns() as any[])
      .filter((col: any) => col.dataField)
      .map((col: any) => ({
        dataField: col.dataField as string,
        width: (col.visibleWidth ?? col.width) as number | string,
      }))
      .filter((col) => col.width !== undefined);

    if (columnWidths.length) {
      this.patchGridLayout({ columnWidths });
    }
  }

  private snapshotColumnOrder(gridInstance: any): void {
    const columnOrder: IBidBreakdownColumnOrder[] = (gridInstance.getVisibleColumns() as any[])
      .filter((col: any) => col.dataField)
      .map((col: any, index: number) => ({
        dataField: col.dataField as string,
        visibleIndex: (col.visibleIndex ?? index) as number,
      }));
    if (columnOrder.length) {
      this.patchGridLayout({ columnOrder });
    }
  }

  private extractSortState(gridInstance: any): void {
    const sortDescriptors: IBidBreakdownSortDescriptor[] = (gridInstance.getVisibleColumns() as any[])
      .filter((col: any) => col.dataField && col.sortOrder)
      .map((col: any) => ({
        dataField: col.dataField as string,
        sortOrder: col.sortOrder as 'asc' | 'desc',
        sortIndex: (col.sortIndex ?? 0) as number,
      }))
      .sort((a, b) => a.sortIndex - b.sortIndex);
    this.patchGridLayout({ sortDescriptors });
  }

  onGenerateReportClick(): void {
    this.router.navigate([`/${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`]);
  }

  private toDefinitionView(item: BidBreakdown): BidBreakdownView {
    const bidBreakdownView: BidBreakdownView = {
      id: item.id,
      parentId: item.parentId ?? null,
      description: !item.description?.trim()
        ? this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.noSystem')
        : item.description,
      totalCost: item.totalCost,
      totalPerQty: item.totalPerQty,
      quantity: item.quantity,
      materialCost: item.materialCost,
      totalLaborHrs: item.totalLaborHrs,
      totalLaborCost: item.totalLaborCost,
      laborCost: item.laborCost,
      laborHrs: item.laborHrs,
      laborFactCost: item.laborFactCost,
      laborFactHrs: item.laborFactHrs,
      indLaborCost: item.indLaborCost,
      indLaborHrs: item.indLaborHrs,
      equipmentCost: item.equipmentCost,
      generalExpensesCost: item.generalExpensesCost,
      subContractorsCost: item.subContractorsCost,
      quotesCost: item.quotesCost,
      adjustmentsCost: item.adjustmentsCost,
      overheadCost: item.overheadCost,
      markupCost: item.markupCost,
      materialPerQty: item.materialPerQty,
      totalLaborPerQty: item.totalLaborPerQty,
      equipmentPerQty: item.equipmentPerQty,
      generalExpensesPerQty: item.generalExpensesPerQty,
      subContractorsPerQty: item.subContractorsPerQty,
      quotesPerQty: item.quotesPerQty,
      overheadPerQty: item.overheadPerQty,
      markupPerQty: item.markupPerQty,
      adjustmentsPerQty: item.adjustmentsPerQty,
      laborFactPerQty: item.laborFactPerQty,
    };

    return bidBreakdownView;
  }
}
