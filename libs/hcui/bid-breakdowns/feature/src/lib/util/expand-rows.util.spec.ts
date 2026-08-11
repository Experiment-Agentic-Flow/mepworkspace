import { createExpandRowManager } from './expand-rows.util';

describe('createExpandRowManager', () => {
  const createRowEvent = (key: string, rowElements: HTMLElement[] | undefined) => ({
    key,
    component: {
      getRowIndexByKey: jest.fn().mockReturnValue(0),
      getRowElement: jest.fn().mockReturnValue(rowElements),
    },
  });

  it('should create its own expandedRowKeys set when no shared set is provided', () => {
    // Act
    const manager = createExpandRowManager();

    // Assert
    expect(manager.expandedRowKeys).toBeInstanceOf(Set);
    expect(manager.expandedRowKeys.size).toBe(0);
  });

  it('should reuse the provided shared set as expandedRowKeys when given', () => {
    // Arrange
    const sharedExpandedKeys = new Set<string>(['existing-key']);

    // Act
    const manager = createExpandRowManager(sharedExpandedKeys);

    // Assert
    expect(manager.expandedRowKeys).toBe(sharedExpandedKeys);
    expect(manager.expandedRowKeys.has('existing-key')).toBe(true);
  });

  it('should add the row key to expandedRowKeys and apply the expanded class when a row is expanded', () => {
    // Arrange
    const manager = createExpandRowManager();
    const rowElement = document.createElement('div');
    const event = createRowEvent('row-1', [rowElement]);

    // Act
    manager.onRowExpanded(event);

    // Assert
    expect(manager.expandedRowKeys.has('row-1')).toBe(true);
    expect(rowElement.classList.contains('row-expanded')).toBe(true);
  });

  it('should not throw when onRowExpanded is called and getRowElement returns undefined', () => {
    // Arrange
    const manager = createExpandRowManager();
    const event = createRowEvent('row-1', undefined);

    // Act
    manager.onRowExpanded(event);

    // Assert
    expect(manager.expandedRowKeys.has('row-1')).toBe(true);
  });

  it('should remove the row key from expandedRowKeys and remove the expanded class when a row is collapsed', () => {
    // Arrange
    const sharedExpandedKeys = new Set<string>(['row-1']);
    const manager = createExpandRowManager(sharedExpandedKeys);
    const rowElement = document.createElement('div');
    rowElement.classList.add('row-expanded');
    const event = createRowEvent('row-1', [rowElement]);

    // Act
    manager.onRowCollapsed(event);

    // Assert
    expect(manager.expandedRowKeys.has('row-1')).toBe(false);
    expect(rowElement.classList.contains('row-expanded')).toBe(false);
  });

  it('should not throw when onRowCollapsed is called and getRowElement returns undefined', () => {
    // Arrange
    const sharedExpandedKeys = new Set<string>(['row-1']);
    const manager = createExpandRowManager(sharedExpandedKeys);
    const event = createRowEvent('row-1', undefined);

    // Act
    manager.onRowCollapsed(event);

    // Assert
    expect(manager.expandedRowKeys.has('row-1')).toBe(false);
  });
});
