import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, inject, signal, viewChild } from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { DxDataGridComponent, DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { CellPreparedEvent, RowClickEvent, RowPreparedEvent } from 'devextreme/ui/data_grid';
import {
  ComparisonProductStatus,
  COMPARISON_PRODUCT_STATUS_LABEL,
  GetComparisonResultsResponseAttribute,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute } from '@angular/router';
import { first, firstValueFrom, map, race, switchMap, throwError } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

interface ComparisonGridRow {
  status: ComparisonProductStatus;
  changesCount: number;
  changedFields: Set<string>;
  beforeValues: Record<string, string>;
  attributes: GetComparisonResultsResponseAttribute[];
  [column: string]: unknown;
}

@Component({
  selector: 'mep-matching-comparison-step',
  imports: [DxDataGridModule, DxTooltipModule, LowerCasePipe],
  templateUrl: './matching-comparison-step.component.html',
  styleUrls: ['./matching-comparison-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MatchingComparisonStepComponent {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly route = inject(ActivatedRoute);

  private previousSelectedRowIndex: number | null = null;

  constructor() {
    effect(() => {
      const current = this.selectedRowIndex();
      const indicesToRepaint = [current, this.previousSelectedRowIndex].filter((i) => i !== null);
      if (indicesToRepaint.length > 0) {
        this.dataGrid().instance.repaintRows(indicesToRepaint);
      }
      this.previousSelectedRowIndex = current;
    });

    effect(() => {
      this.showChangedOnly();
      this.dataGrid()?.instance?.repaint();
    });
  }

  readonly dataGrid = viewChild.required<DxDataGridComponent>('dataGrid');

  readonly statusLabels = COMPARISON_PRODUCT_STATUS_LABEL;
  protected readonly ComparisonProductStatus = ComparisonProductStatus;
  readonly pageSize = 20;
  private readonly statusFilter = [ComparisonProductStatus.Updated, ComparisonProductStatus.New].join(',');

  private readonly fileId = toSignal(this.route.parent!.paramMap.pipe(map((params) => params.get('fileId') ?? '')), {
    initialValue: '',
  });
  readonly panelOpen = signal(false);
  readonly selectedRowIndex = signal<number | null>(null);
  readonly dynamicColumns = signal<{ caption: string; dataField: string }[]>([]);
  readonly showChangedOnly = signal(false);
  private readonly currentPageRows = signal<ComparisonGridRow[]>([]);
  private readonly changedColumnNames = computed(() => {
    const changed = new Set<string>();
    for (const row of this.currentPageRows()) {
      if (row.status === ComparisonProductStatus.Updated) {
        row.changedFields.forEach((f) => changed.add(f));
      }
    }
    return changed;
  });

  readonly visibleColumns = computed(() => {
    const cols = this.dynamicColumns();
    if (!this.showChangedOnly()) {
      return cols;
    }
    const changed = this.changedColumnNames();
    return cols.filter((col) => changed.has(col.dataField));
  });

  readonly changedRowIndexes = computed(() =>
    this.currentPageRows().flatMap((row, index) => (row.status === ComparisonProductStatus.Updated ? [index] : []))
  );

  readonly selectedRow = computed(() => {
    const index = this.selectedRowIndex();
    return index !== null ? this.currentPageRows()[index] : null;
  });
  readonly panelChangeRows = computed(() =>
    (this.selectedRow()?.attributes ?? [])
      .filter((a) => a.changed)
      .map((a) => ({
        column: a.name,
        before: a.beforeValue,
        after: a.afterValue,
      }))
  );
  private readonly currentChangedPosition = computed(() => {
    const index = this.selectedRowIndex();
    if (index === null) {
      return -1;
    }
    return this.changedRowIndexes().indexOf(index);
  });
  readonly isPrevDisabled = computed(() => this.currentChangedPosition() <= 0);
  readonly isNextDisabled = computed(() => {
    const pos = this.currentChangedPosition();
    return pos < 0 || pos >= this.changedRowIndexes().length - 1;
  });

  dataSource = new CustomStore({
    load: (loadOptions) => {
      const offset = loadOptions.skip ?? 0;
      const take = loadOptions.take ?? this.pageSize;
      const page = Math.floor(offset / take) + 1;
      const pageSize = take;

      this.fileProcessingFacade.loadComparisonResults(this.fileId(), page, pageSize, this.statusFilter);

      return firstValueFrom(
        race(
          this.fileProcessingFacade.getComparisonResultsSuccess$.pipe(
            first(),
            map(({ results }) => {
              this.dynamicColumns.set(results.columns.map((col) => ({ caption: col, dataField: col })));

              const rows: ComparisonGridRow[] = (results.products.items ?? []).map((product) => ({
                status: product.status,
                changesCount: product.changesCount,
                changedFields: new Set(product.attributes.filter((a) => a.changed).map((a) => a.name)),
                beforeValues: Object.fromEntries(product.attributes.filter((a) => a.changed).map((a) => [a.name, a.beforeValue])),
                attributes: product.attributes,
                ...Object.fromEntries(product.attributes.map((attr) => [attr.name, attr.afterValue])),
              }));

              this.currentPageRows.set(rows);

              return {
                data: rows,
                totalCount: results.products.totalItems,
              };
            })
          ),
          this.fileProcessingFacade.getComparisonResultsFailure$.pipe(
            first(),
            switchMap(({ error }) => throwError(() => new Error(error)))
          )
        )
      );
    },
  });

  onRowClick(event: RowClickEvent<ComparisonGridRow>): void {
    if (event.rowType !== 'data' || event.data.status !== ComparisonProductStatus.Updated) {
      return;
    }
    this.selectedRowIndex.set(event.rowIndex);
    this.panelOpen.set(true);
  }

  onPanelClose(): void {
    this.panelOpen.set(false);
    this.selectedRowIndex.set(null);
  }

  onPanelNavigate(direction: 'prev' | 'next'): void {
    const offset = direction === 'prev' ? -1 : 1;
    const target = this.changedRowIndexes()[this.currentChangedPosition() + offset];
    if (target !== undefined) {
      this.selectedRowIndex.set(target);
    }
  }

  onRowPrepared(e: RowPreparedEvent<ComparisonGridRow>): void {
    if (e.rowType !== 'data') {
      return;
    }
    e.rowElement.classList.toggle('row-selected', e.rowIndex === this.selectedRowIndex());
  }

  onCellPrepared(e: CellPreparedEvent<ComparisonGridRow>): void {
    if (e.rowType !== 'data' || !e.column.dataField) {
      return;
    }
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
