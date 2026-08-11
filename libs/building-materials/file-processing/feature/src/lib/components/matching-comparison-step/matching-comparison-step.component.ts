import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnDestroy,
  OnInit,
  signal,
  untracked,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { TextOverflowDirective } from '../../directives/text-overflow.directive';
import { DxDataGridComponent, DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { CellPreparedEvent, OptionChangedEvent, RowClickEvent, RowPreparedEvent } from 'devextreme/ui/data_grid';
import {
  ComparisonAnomalyLabel,
  ComparisonProductStatus,
  COMPARISON_PRODUCT_STATUS_LABEL,
  FileJobStatus,
  GetComparisonResultsResponseAttribute,
  GetComparisonResultsResponseProduct,
  ToastNotificationType,
  FileProcessingStepStrategy,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { firstValueFrom, map, race } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ModusWcButton, ModusWcIcon, ModusWcSwitch, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';
import { MepResizablePanelComponent } from '../resizable-panel/resizable-panel.component';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';

interface ComparisonGridRow {
  status: ComparisonProductStatus;
  changesCount: number;
  changedFields: Set<string>;
  beforeValues: Record<string, string>;
  attributes: GetComparisonResultsResponseAttribute[];
  anomalies: string[];
  conflictRows: ComparisonGridRow[];
  conflictGroupId: string | null;
  isConflictChild: boolean;
  [column: string]: unknown;
}

@Component({
  selector: 'mep-matching-comparison-step',
  imports: [
    DxDataGridModule,
    DxTooltipModule,
    LowerCasePipe,
    MepResizablePanelComponent,
    TextOverflowDirective,
    ModusWcButton,
    ModusWcIcon,
    ModusWcSwitch,
    ModusWcTooltip,
  ],
  templateUrl: './matching-comparison-step.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./matching-comparison-step.component.scss'],
})
export class MatchingComparisonStepComponent implements FileProcessingStepStrategy, OnInit, OnDestroy {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly registry = inject(StepStrategyRegistryService);
  private readonly toastService = inject(FileProcessingToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly stepLoadingService = inject(FileProcessingStepLoadingService);
  private readonly permissionService = inject(FileProcessingPermissionService);

  private readonly previousSelectedRowIndex = signal<number | null>(null);

  readonly dataGrid = viewChild.required<DxDataGridComponent>('dataGrid');

  readonly statusLabels = COMPARISON_PRODUCT_STATUS_LABEL;
  protected readonly ComparisonProductStatus = ComparisonProductStatus;
  protected readonly ComparisonAnomalyLabel = ComparisonAnomalyLabel;
  readonly pageSize = 20;
  readonly isReadOnly = this.permissionService.isReadOnly;

  private readonly DEFAULT_COMPARISON_FILTER = new Set([ComparisonProductStatus.Updated, ComparisonProductStatus.New]);
  private readonly ALL_COMPARISON_STATUSES = new Set([
    ComparisonProductStatus.Updated,
    ComparisonProductStatus.New,
    ComparisonProductStatus.Unchanged,
  ]);
  private readonly _statusFilter = signal<Set<string>>(new Set());
  readonly statusFilter = this._statusFilter.asReadonly();
  readonly activeComparisonFilter = computed(() => {
    const selected = this._statusFilter();
    return selected.size > 0 ? selected : this.DEFAULT_COMPARISON_FILTER;
  });

  onFilterToggle(status: string): void {
    this._statusFilter.set(this.toggled(this._statusFilter(), status));
  }

  onSelectAllFilters(): void {
    const current = this._statusFilter();
    const allActive =
      current.size === this.ALL_COMPARISON_STATUSES.size &&
      [...this.ALL_COMPARISON_STATUSES].every((s) => current.has(s));
    this._statusFilter.set(allActive ? new Set() : new Set(this.ALL_COMPARISON_STATUSES));
  }

  private toggled<T>(current: Set<T>, status: T): Set<T> {
    const next = new Set(current);
    next.has(status) ? next.delete(status) : next.add(status);
    return next;
  }

  private readonly filterParam = computed(() => [...this.activeComparisonFilter()].join(','));

  private readonly fileId = toSignal(this.route.parent!.paramMap.pipe(map((params) => params.get('fileId') ?? '')), {
    initialValue: '',
  });

  readonly isSaving = signal(false);
  readonly isFirstLoadDone = signal(false);
  readonly totalItems = signal(0);
  readonly criticalProducts = signal(0);
  private readonly fileProcessingJob = toSignal(this.fileProcessingFacade.fileProcessingJob$, { initialValue: null });

  readonly isContinueDisabled = computed(
    () => this.isSaving() || this.fileProcessingJob()?.status === FileJobStatus.Completed || this.isReadOnly()
  );
  readonly hasDraftSave = signal(false);

  onContinue(): void {
    const fileId = this.fileId();
    if (fileId) {
      this.isSaving.set(true);
      this.fileProcessingFacade.confirmComparison(fileId);
    }
  }

  readonly panelOpen = signal(false);
  readonly panelWidth = signal(576);

  readonly selectedRowIndex = signal<number | null>(null);
  readonly pkColumns = signal<{ caption: string; dataField: string }[]>([]);
  readonly columns = signal<{ caption: string; dataField: string }[]>([]);
  readonly dynamicColumns = signal<{ caption: string; dataField: string }[]>([]);
  readonly showChangedOnly = signal(false);
  readonly isChangedOnlyToggleDisabled = computed(
    () => !this.activeComparisonFilter().has(ComparisonProductStatus.Updated)
  );
  private readonly cachedDeduped = signal<ComparisonGridRow[]>([]);
  private isExpandToggle = false;
  readonly expandedGroups = signal<Set<string>>(new Set());
  readonly currentPageRows = computed(() => {
    const rows = this.cachedDeduped();
    const expanded = this.expandedGroups();
    const result: ComparisonGridRow[] = [];
    for (const row of rows) {
      result.push(row);
      if (row.conflictGroupId && expanded.has(row.conflictGroupId)) {
        result.push(...row.conflictRows);
      }
    }
    return result;
  });
  private toGridRow(product: GetComparisonResultsResponseProduct): ComparisonGridRow {
    return {
      status: product.status,
      changesCount: product.changesCount,
      anomalies: product.anomalies ?? [],
      conflictGroupId: product.sourceConflictGroupId || product.targetConflictGroupId || null,
      conflictRows: [],
      isConflictChild: false,
      changedFields: new Set(product.attributes.filter((a) => a.changed).map((a) => a.name)),
      beforeValues: Object.fromEntries(product.attributes.filter((a) => a.changed).map((a) => [a.name, a.beforeValue])),
      attributes: product.attributes,
      ...Object.fromEntries(product.attributes.map((attr) => [attr.name, attr.afterValue])),
    };
  }

  private groupCriticalRows(rows: ComparisonGridRow[]): ComparisonGridRow[] {
    const headers = new Map<string, ComparisonGridRow>();
    const children = new Set<ComparisonGridRow>();
    for (const row of rows) {
      if (row.status !== ComparisonProductStatus.Critical || !row.conflictGroupId) {
        continue;
      }
      const header = headers.get(row.conflictGroupId);
      if (!header) {
        headers.set(row.conflictGroupId, row);
      } else {
        header.conflictRows.push(row);
        row.isConflictChild = true;
        children.add(row);
      }
    }
    return rows.filter((r) => !children.has(r));
  }

  private readonly changedColumnNames = computed(
    () =>
      new Set(
        this.cachedDeduped()
          .filter((row) => row.status === ComparisonProductStatus.Updated)
          .flatMap((row) => [...row.changedFields])
      )
  );

  readonly visibleColumns = computed(() => {
    const cols = this.dynamicColumns();
    if (!this.showChangedOnly()) {
      return cols;
    }
    const changed = this.changedColumnNames();

    return [...this.pkColumns(), ...this.columns().filter((col) => changed.has(col.dataField))];
  });

  readonly navigableRowIndexes = computed(() =>
    this.currentPageRows().flatMap((row, index) =>
      row.status === ComparisonProductStatus.Updated ||
      row.status === ComparisonProductStatus.New ||
      row.status === ComparisonProductStatus.Critical
        ? [index]
        : []
    )
  );
  readonly selectedRow = signal<ComparisonGridRow | null>(null);
  readonly panelChangeRows = computed(() => {
    const row = this.selectedRow();
    if (!row) {
      return [];
    }

    return row.attributes
      .filter(
        (a) =>
          row.status === ComparisonProductStatus.New || row.status === ComparisonProductStatus.Critical || a.changed
      )
      .map((a) => ({
        column: a.name,
        before: a.beforeValue,
        after: a.afterValue,
      }));
  });
  private readonly currentChangedPosition = computed(() => {
    const index = this.selectedRowIndex();
    if (index === null) {
      return -1;
    }
    return this.navigableRowIndexes().indexOf(index);
  });
  readonly isPrevDisabled = computed(() => this.currentChangedPosition() <= 0);
  readonly isNextDisabled = computed(() => {
    const pos = this.currentChangedPosition();
    return pos < 0 || pos >= this.navigableRowIndexes().length - 1;
  });

  readonly dataSource = new CustomStore({
    load: (loadOptions) => {
      if (this.isExpandToggle) {
        this.isExpandToggle = false;
        return Promise.resolve({ data: this.currentPageRows(), totalCount: this.totalItems() });
      }

      const offset = loadOptions.skip ?? 0;
      const take = loadOptions.take ?? this.pageSize;
      const page = Math.floor(offset / take) + 1;

      this.fileProcessingFacade.loadComparisonResults(this.fileId(), page, take, this.filterParam());

      return firstValueFrom(
        race(
          this.fileProcessingFacade.getComparisonResultsSuccess$.pipe(
            map(({ results }) => {
              this.pkColumns.set(results.primaryKeyColumns.map((col) => ({ caption: col, dataField: col })));
              this.columns.set(results.columns.map((col) => ({ caption: col, dataField: col })));
              this.dynamicColumns.set([...this.pkColumns(), ...this.columns()]);

              const deduped = this.groupCriticalRows((results.products.items ?? []).map((p) => this.toGridRow(p)));
              this.cachedDeduped.set(deduped);
              this.expandedGroups.set(new Set());

              this.stepLoadingService.markLoaded();
              this.isFirstLoadDone.set(true);
              this.totalItems.set(results.products.totalItems);
              this.criticalProducts.set(results.summary?.criticalProducts ?? 0);

              return {
                data: deduped,
                totalCount: results.products.totalItems,
              };
            })
          ),
          this.fileProcessingFacade.getComparisonResultsFailure$.pipe(
            map(({ error }) => {
              this.stepLoadingService.markLoaded();
              throw new Error(error);
            })
          )
        )
      );
    },
  });

  constructor() {
    effect(() => {
      const current = this.selectedRowIndex();
      const indicesToRepaint = [current, untracked(this.previousSelectedRowIndex)].filter((i) => i !== null);
      if (indicesToRepaint.length > 0) {
        this.dataGrid().instance.repaintRows(indicesToRepaint);
      }
      this.previousSelectedRowIndex.set(current);
    });

    effect(() => {
      this.showChangedOnly();
      this.dataGrid()?.instance?.repaint();
    });

    effect(() => {
      this.statusFilter();
      if (untracked(this.isFirstLoadDone)) {
        this.selectedRowIndex.set(null);
        this.selectedRow.set(null);
        this.panelOpen.set(false);
        this.dataGrid()?.instance?.refresh();
      }
    });

    effect(() => {
      if (this.isChangedOnlyToggleDisabled() && untracked(this.showChangedOnly)) {
        this.showChangedOnly.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.stepLoadingService.markLoading();
    this.registry.register(this);

    this.fileProcessingFacade.confirmComparisonSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.fileProcessingFacade.dispatchComparisonApproved();
      this.router.navigate(['/file-processing/dashboard']);
    });

    this.fileProcessingFacade.confirmComparisonFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.toastService.show({ message: 'Something went wrong.', type: ToastNotificationType.Error });
    });
  }

  ngOnDestroy(): void {
    this.stepLoadingService.markLoaded();
    this.registry.clear();
  }

  onRowClick(event: RowClickEvent<ComparisonGridRow>): void {
    if (
      event.rowType === 'data' &&
      (event.data.status === ComparisonProductStatus.Updated ||
        event.data.status === ComparisonProductStatus.New ||
        event.data.status === ComparisonProductStatus.Critical)
    ) {
      this.selectedRowIndex.set(event.rowIndex);
      this.selectedRow.set(event.data);
      this.panelOpen.set(true);
    }
  }

  onPanelClose(): void {
    this.panelOpen.set(false);
    this.selectedRowIndex.set(null);
    this.selectedRow.set(null);
  }

  onPanelNavigate(isNext: boolean): void {
    const offset = isNext ? 1 : -1;
    const target = this.navigableRowIndexes()[this.currentChangedPosition() + offset];
    if (target !== undefined) {
      this.selectedRowIndex.set(target);
      this.selectedRow.set(this.currentPageRows()[target]);
    }
  }

  onRowPrepared(e: RowPreparedEvent<ComparisonGridRow>): void {
    if (e.rowType === 'data') {
      e.rowElement.classList.toggle('row-selected', e.rowIndex === this.selectedRowIndex());
      e.rowElement.classList.toggle('critical-row', e.data.status === ComparisonProductStatus.Critical);
      e.rowElement.classList.toggle('conflict-child-row', !!e.data.isConflictChild);
    }
  }

  toggleGroup(groupId: string | null): void {
    if (!groupId) {
      return;
    }
    const next = new Set(this.expandedGroups());
    next.has(groupId) ? next.delete(groupId) : next.add(groupId);
    this.expandedGroups.set(next);
    this.isExpandToggle = true;
    this.dataGrid().instance.refresh();
  }

  isGroupExpanded(groupId: string | null): boolean {
    return groupId !== null && this.expandedGroups().has(groupId);
  }

  onGridOptionChanged(e: OptionChangedEvent): void {
    if (e.name === 'paging') {
      this.selectedRowIndex.set(null);
      this.selectedRow.set(null);
      this.panelOpen.set(false);
    }
  }

  onCellPrepared(e: CellPreparedEvent<ComparisonGridRow>): void {
    if (e.rowType === 'data' && e.column.dataField) {
      const row = e.data as ComparisonGridRow;
      if (
        row.status === ComparisonProductStatus.Updated &&
        e.column.dataField !== 'status' &&
        row.changedFields.has(e.column.dataField)
      ) {
        e.cellElement.classList.add('cell-changed');
      }
    }
  }

  formatChangedTooltip(beforeValue: string | null | undefined, afterValue: string | null | undefined): string {
    const before = !!beforeValue ? String(beforeValue) : '-';
    const after = !!afterValue ? String(afterValue) : '-';
    return `Changed: ${before} → ${after}`;
  }

  getAnomalyTooltipContent(data: ComparisonGridRow): string {
    return this.buildAnomalyMessage(data.anomalies?.[0] ?? '', this.resolveSiblingCount(data));
  }

  private resolveSiblingCount(row: ComparisonGridRow): number {
    if (row.isConflictChild && row.conflictGroupId) {
      return (
        this.cachedDeduped().find((r) => !r.isConflictChild && r.conflictGroupId === row.conflictGroupId)?.conflictRows
          .length ?? 0
      );
    }
    return row.conflictRows?.length ?? 0;
  }

  private buildAnomalyMessage(anomalyType: string, siblingCount: number): string {
    const pks = this.pkColumns();
    const pk = pks.length === 1 ? pks[0].caption : pks.map((c) => c.caption).join(', ');
    if (anomalyType === 'TargetKeyConflict') {
      const prefix = pks.length === 1 ? 'Target key conflict.' : 'Target key conflict. PK combination:';
      return `${prefix} ${pk} matches more than one EDMS record`;
    } else {
      const pkLabel = pks.length === 1 ? 'PK' : 'PK combination';
      const count = siblingCount === 1 ? '1 more record has' : `${siblingCount} more records have`;
      return `Source key conflict. ${count} the same ${pkLabel}: ${pk}`;
    }
  }

  getAnomalyCount(anomalies: string[]): string {
    return anomalies
      .slice(1)
      .map((a) => ComparisonAnomalyLabel[a] ?? a)
      .join(', ');
  }
}
