import { createEmptyBidBreakdownGridLayoutSettings } from './bid-breakdown-grid-layout.util';

describe('createEmptyBidBreakdownGridLayoutSettings', () => {
  it('should return an empty grid layout settings snapshot', () => {
    // Act
    const result = createEmptyBidBreakdownGridLayoutSettings();

    // Assert
    expect(result).toEqual({
      columnWidths: [],
      columnOrder: [],
      sortDescriptors: [],
    });
  });

  it('should return a new object instance on each call', () => {
    // Act
    const first = createEmptyBidBreakdownGridLayoutSettings();
    const second = createEmptyBidBreakdownGridLayoutSettings();

    // Assert
    expect(first).not.toBe(second);
    expect(first.columnWidths).not.toBe(second.columnWidths);
    expect(first.columnOrder).not.toBe(second.columnOrder);
    expect(first.sortDescriptors).not.toBe(second.sortDescriptors);
  });
});
