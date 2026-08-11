import { inject, Injectable } from '@angular/core';
import { Workbook } from 'exceljs';
import { DataGridCell, exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeName } from '../transloco.scope';
import dxDataGrid from 'devextreme/ui/data_grid';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';

const cellTemplateToNumFmt: Record<string, string> = {
  precisionOneCell: '#,##0.0',
  precisionTwoCell: '#,##0.00',
  precisionThreeCell: '#,##0.000',
};

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownExportService {
  private readonly transloco = inject(TranslocoService);
  private readonly toastService = inject(MepToastService);

  async exportGrid({
    gridInstance,
    estimateName,
    bidBreakdownName,
    currencySymbol,
    columns,
    allHierarchyData,
  }: {
    gridInstance: dxDataGrid;
    estimateName: string;
    bidBreakdownName: string;
    currencySymbol?: string;
    columns: MEPColumnOptions[];
    allHierarchyData?: BidBreakdownView[];
  }) {
    const numFmtByField = this.buildNumFmtMap(columns, currencySymbol);
    const now = new Date();
    // Format: YYYY-MM-DD-HH-mm
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
    const filename = `${estimateName} - ${bidBreakdownName} ${dateStr}.xlsx`;

    const workbook = new Workbook();
    try {
      const worksheet = workbook.addWorksheet();

      if (allHierarchyData?.length) {
        // Export full hierarchy — the parent grid only holds root rows so DevExtreme's
        // exportDataGrid would miss all child rows. Write all levels directly instead.
        this.exportHierarchically(worksheet, gridInstance, allHierarchyData, currencySymbol, numFmtByField);
      } else {
        // Fallback: export whatever the parent grid instance currently contains.
        let firstFooterRow = Infinity;
        await exportDataGrid({
          component: gridInstance,
          worksheet,
          selectedRowsOnly: false,
          customizeCell: (options) => {
            if (options.gridCell && options.excelCell) {
              if (options.gridCell.rowType === 'totalFooter' && options.excelCell.row) {
                firstFooterRow = Math.min(firstFooterRow, options.excelCell.row);
              }
              this.customizeExportCell(options.gridCell, options.excelCell, currencySymbol, numFmtByField);
            }
          },
        });
        if (firstFooterRow !== Infinity) {
          worksheet.spliceRows(firstFooterRow, 0, []);
        }
      }

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), filename);
    } catch (e) {
      this.toastService.error(this.transloco.translate(`${featureScopeName}.export.failed`));
    }
  }

  private exportHierarchically(
    worksheet: any,
    gridInstance: dxDataGrid,
    allData: BidBreakdownView[],
    currencySymbol: string | undefined,
    numFmtByField: Map<string, string>
  ): void {
    // Use the parent grid's visible columns so column order and visibility from the
    // saved view are respected. Filter out non-data columns (expand chevron, selection).
    const visibleCols = (gridInstance.getVisibleColumns() as any[]).filter(
      (col) => col.dataField && col.type !== 'selection' && col.type !== 'detailExpand'
    );

    // Header row
    const headers = visibleCols.map((col) =>
      col.headerCellTemplate === 'currencyHeaderCell' && currencySymbol
        ? `${col.caption} (${currencySymbol})`
        : (col.caption ?? col.dataField)
    );
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };

    // Write all rows depth-first starting from roots (parentId === null / undefined)
    this.writeHierarchyRows(worksheet, allData, null, 0, visibleCols, numFmtByField);
  }

  private writeHierarchyRows(
    worksheet: any,
    allData: BidBreakdownView[],
    parentId: string | null | undefined,
    depth: number,
    visibleCols: any[],
    numFmtByField: Map<string, string>
  ): void {
    const children = allData.filter((row) => (row.parentId ?? null) === parentId);
    for (const row of children) {
      const cellValues = visibleCols.map((col) => {
        const val = (row as any)[col.dataField];
        return val !== undefined ? val : '';
      });

      const excelRow = worksheet.addRow(cellValues);

      // Excel outline grouping so the hierarchy is collapsible in Excel
      if (depth > 0) {
        excelRow.outlineLevel = depth;
      }

      // Indent the description cell visually to mirror the on-screen indentation
      const descIdx = visibleCols.findIndex((col) => col.dataField === 'description');
      if (descIdx >= 0) {
        excelRow.getCell(descIdx + 1).alignment = { indent: depth * 2, wrapText: false };
      }

      // Apply number formats
      visibleCols.forEach((col, idx) => {
        const fmt = numFmtByField.get(col.dataField);
        if (fmt) {
          excelRow.getCell(idx + 1).numFmt = fmt;
        }
      });

      // Recurse for children of this row
      this.writeHierarchyRows(worksheet, allData, row.id, depth + 1, visibleCols, numFmtByField);
    }
  }

  private buildNumFmtMap(columns: MEPColumnOptions[], currencySymbol?: string): Map<string, string> {
    const map = new Map<string, string>();
    for (const col of columns) {
      if (col.dataField && col.cellTemplate) {
        const fmt = cellTemplateToNumFmt[col.cellTemplate];
        if (fmt) {
          const isCurrencyColumn = col.headerCellTemplate === 'currencyHeaderCell';
          map.set(col.dataField, isCurrencyColumn && currencySymbol ? `"${currencySymbol}"${fmt}` : fmt);
        }
      }
    }
    return map;
  }

  private customizeExportCell(
    gridCell: DataGridCell,
    excelCell: any,
    currencySymbol: string | undefined,
    numFmtByField: Map<string, string>
  ): void {
    if (
      gridCell.rowType === 'header' &&
      gridCell.column?.headerCellTemplate === 'currencyHeaderCell' &&
      currencySymbol
    ) {
      excelCell.value = `${gridCell.column.caption} (${currencySymbol})`;
      return;
    }

    if (gridCell.rowType === 'data') {
      this.applyNumFmt(excelCell, gridCell.column?.dataField, numFmtByField);
      return;
    }

    if (gridCell.rowType !== 'totalFooter') {
      return;
    }

    const summaryItemName =
      (gridCell as { totalSummaryItemName?: string }).totalSummaryItemName ??
      (gridCell as { totalSummaryItem?: { name?: string } }).totalSummaryItem?.name;

    if (summaryItemName?.endsWith('Label')) {
      const rowKey = summaryItemName.slice(0, -'Label'.length);
      excelCell.value = this.transloco.translate(`bidBreakdownFeature.bidBreakdownGrid.totals.${rowKey}`);
      return;
    }

    excelCell.value =
      (gridCell as { valueText?: string | number }).valueText ?? (gridCell as { value?: string | number }).value ?? '';

    this.applyNumFmt(excelCell, gridCell.column?.dataField, numFmtByField);
  }

  private applyNumFmt(excelCell: any, dataField: string | undefined, numFmtByField: Map<string, string>): void {
    if (typeof excelCell.value === 'number' && dataField) {
      const numFmt = numFmtByField.get(dataField);
      if (numFmt) {
        excelCell.numFmt = numFmt;
      }
    }
  }
}
