import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal } from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { DxDataGridModule } from 'devextreme-angular';
import { CellPreparedEvent, RowClickEvent } from 'devextreme/ui/data_grid';
import {
  ComparisonProductStatus,
  COMPARISON_PRODUCT_STATUS_LABEL,
  GetComparisonResultsResponseAttribute,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute } from '@angular/router';

interface ComparisonGridRow {
  rowId: number;
  status: ComparisonProductStatus;
  changesCount: number;
  changedFields: Set<string>;
  attributes: GetComparisonResultsResponseAttribute[];
  [column: string]: unknown;
}

@Component({
  selector: 'mep-matching-comparison-step',
  imports: [DxDataGridModule, LowerCasePipe],
  templateUrl: './matching-comparison-step.component.html',
  styleUrls: ['./matching-comparison-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MatchingComparisonStepComponent implements OnInit {
  private readonly facade = inject(FileProcessingFacade);
  private readonly route = inject(ActivatedRoute);

  readonly statusLabels = COMPARISON_PRODUCT_STATUS_LABEL;
  protected readonly ComparisonProductStatus = ComparisonProductStatus;

  readonly showUnchanged = signal(false);
  readonly panelOpen = signal(false);
  readonly selectedRowIndex = signal<number | null>(null);

  private readonly comparisonResults = toSignal(this.facade.comparisonResults$);

  readonly dynamicColumns = computed(
    () => this.comparisonResults()?.columns.map((col) => ({ caption: col, dataField: col })) ?? []
  );

  readonly gridRows = computed<ComparisonGridRow[]>(() =>
    (this.comparisonResults()?.products.items ?? [])
      .filter((product) => this.showUnchanged() || product.status !== ComparisonProductStatus.Unchanged)
      .map((product, index) => ({
        rowId: index,
        status: product.status,
        changesCount: product.changesCount,
        changedFields: new Set(product.attributes.filter((a) => a.changed).map((a) => a.name)),
        attributes: product.attributes,
        ...Object.fromEntries(product.attributes.map((attr) => [attr.name, attr.afterValue])),
      }))
  );

  readonly changedRowIndexes = computed(() =>
    this.gridRows().flatMap((row, index) => (row.changedFields.size > 0 ? [index] : []))
  );

  readonly selectedRow = computed(() => {
    const index = this.selectedRowIndex();
    return index !== null ? this.gridRows()[index] : null;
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

  readonly canGoPrev = computed(() => this.currentChangedPosition() > 0);

  readonly canGoNext = computed(() => {
    const pos = this.currentChangedPosition();
    return pos >= 0 && pos < this.changedRowIndexes().length - 1;
  });

  ngOnInit(): void {
    const fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? '';
    this.facade.loadComparisonResults(fileId);
  }

  onRowClick(event: RowClickEvent<ComparisonGridRow>): void {
    if (event.rowType !== 'data' || event.data.changedFields.size === 0) {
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

  onCellPrepared(e: CellPreparedEvent<ComparisonGridRow>): void {
    if (e.rowType !== 'data' || !e.column.dataField) {
      return;
    }
    const row = e.data as ComparisonGridRow;
    if (e.column.dataField !== 'status' && row.changedFields.has(e.column.dataField)) {
      e.cellElement.style.backgroundColor = '#FFEDD5';
    }
  }
}
