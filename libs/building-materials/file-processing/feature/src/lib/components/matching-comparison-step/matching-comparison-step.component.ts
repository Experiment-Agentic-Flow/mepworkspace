import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal } from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { DxDataGridModule } from 'devextreme-angular';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';
import {
  ComparisonProductStatus,
  COMPARISON_PRODUCT_STATUS_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute } from '@angular/router';

interface ComparisonGridRow {
  status: ComparisonProductStatus;
  changesCount: number;
  changedFields: Set<string>;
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
  readonly showUnchanged = signal(false);
  protected readonly ComparisonProductStatus = ComparisonProductStatus;

  private readonly comparisonResults = toSignal(this.facade.comparisonResults$);

  readonly dynamicColumns = computed(
    () => this.comparisonResults()?.columns.map((col) => ({ caption: col, dataField: col })) ?? []
  );

  readonly gridRows = computed<ComparisonGridRow[]>(() =>
    (this.comparisonResults()?.products.items ?? [])
      .filter((product) => this.showUnchanged() || product.status !== ComparisonProductStatus.Unchanged)
      .map((product) => ({
        status: product.status,
        changesCount: product.changesCount,
        changedFields: new Set(product.attributes.filter((a) => a.changed).map((a) => a.name)),
        ...Object.fromEntries(product.attributes.map((attr) => [attr.name, attr.afterValue])),
      }))
  );

  ngOnInit(): void {
    const fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? '';
    this.facade.loadComparisonResults(fileId);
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
