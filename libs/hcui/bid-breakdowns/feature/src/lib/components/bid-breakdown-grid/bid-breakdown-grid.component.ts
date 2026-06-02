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
import { BidBreakdown, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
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
  private readonly authenticateApi = inject(AuthenticateApi);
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
    this.gridOptions.onContentReady = () => {
      this.isApplyingView = false;
    };
    this.gridOptions.onOptionChanged = (e: { name?: string }) => {
      if (e.name === 'columns' && !this.isApplyingView) {
        this.gridViewsApi.setGridEdited(true);
      }
    };
    this.initGridViews();
    this.gridOptions.dataSource = this.bidBreakdowns().map((bidBreakdown) => this.toDefinitionView(bidBreakdown));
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

  onGenerateReportClick(): void {
    this.router.navigate([`/${BID_BREAKDOWN_ROUTE_PATHS.REPORT}`]);
  }

  private toDefinitionView(item: BidBreakdown): BidBreakdownView {
    const bidBreakdownView: BidBreakdownView = {
      description: !item.description?.trim()
        ? this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.noSystem')
        : item.description,
      totalCost: item.totalCost,
      totalPerQty: 0,
      quantity: 0,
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
      materialPerQty: 0,
      totalLaborPerQty: 0,
      totalMaterialAndLaborPerQty: 0,
      equipmentPerQty: 0,
      genExpPerQty: 0,
      subcontractorsPerQty: 0,
      quotesPerQty: 0,
      overheadPerQty: 0,
      markupPerQty: 0,
      adjustmentsPerQty: 0,
    };

    return bidBreakdownView;
  }
}
