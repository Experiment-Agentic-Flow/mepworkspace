import { CustomColumn, BulkEditColumnOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';

export function mapExtraColumnsToGridOptions(extraCols: CustomColumn[]): BulkEditColumnOptions[] {
  if (!extraCols?.length) return [];
  return extraCols.map((col) => ({
    dataField: col.dataField ?? col.colId ?? '',
    caption: col.caption ?? col.dataField ?? '',
    cssClass: `column-header${col.allowEditing ? '' : ' readonly-column-header'}`,
    allowEditing: col.allowEditing ?? false,
    allowFiltering: col.allowFiltering ?? true,
    allowSorting: col.allowSorting ?? true,
    width: col.width ?? 120,
    minWidth: 80,
    visibleIndex: col.visibleIndex ?? Number.MAX_SAFE_INTEGER,
  }));
}
