import { BidBreakdownGridLayoutSettings } from '@hcworkspace/hcui/bid-breakdowns/model';

/**
 * Creates an empty {@link BidBreakdownGridLayoutSettings} snapshot (no column widths,
 * column order or sort descriptors), used as the default state before the master grid
 * has captured any layout to propagate to nested hierarchy detail grids.
 */
export function createEmptyBidBreakdownGridLayoutSettings(): BidBreakdownGridLayoutSettings {
  return {
    columnWidths: [],
    columnOrder: [],
    sortDescriptors: [],
  };
}
