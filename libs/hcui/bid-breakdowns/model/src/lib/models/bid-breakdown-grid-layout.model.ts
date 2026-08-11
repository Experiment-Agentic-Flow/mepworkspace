export interface IBidBreakdownColumnWidth {
  dataField: string;
  width: number | string;
}

export interface IBidBreakdownColumnOrder {
  dataField: string;
  visibleIndex: number;
}

export interface IBidBreakdownSortDescriptor {
  dataField: string;
  sortOrder: 'asc' | 'desc';
  sortIndex: number;
}

/**
 * Groups the grid layout state (column widths, column order and sort descriptors)
 * that the master bid-breakdown grid snapshots and propagates to every nested
 * hierarchy detail grid.
 */
export interface BidBreakdownGridLayoutSettings {
  columnWidths: IBidBreakdownColumnWidth[];
  columnOrder: IBidBreakdownColumnOrder[];
  sortDescriptors: IBidBreakdownSortDescriptor[];
}
