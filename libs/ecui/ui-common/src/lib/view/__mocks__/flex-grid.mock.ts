import { CellRange, CellRangeEventArgs, FormatItemEventArgs, CellType } from '@mescius/wijmo.grid';

/**
 * Mock implementation of FlexGrid for unit tests
 */
export class FlexGridMock {
  // Properties
  public rows = {
    beginUpdate: () => {},
    endUpdate: () => {},
    clear: () => {},
    push: () => {},
    splice: () => {},
    last: () => ({}),
    forEach: (callback) => {},
    filter: () => [],
    length: 0
  };

  public columns = {
    forEach: (callback) => {},
    length: 0
  };

  public selectedRanges: CellRange[] = [];
  public selectedItems: any[] = [];
  public collectionView = {
    currentItem: null
  };

  public autoSizeMode = 0;
  public hostElement = {
    addEventListener: (event: string, handler: (e: any) => void) => {},
    getBoundingClientRect: () => ({ height: 500 })
  };
  public activeEditor = null;
  public frozenColumns = 0;
  public columnFooters = {
    rows: {
      beginUpdate: () => {},
      endUpdate: () => {},
      clear: () => {},
      push: () => {}
    }
  };

  // Events with handlers
  public draggedColumn = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {}
  };
  
  public resizedColumn = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {}
  };
  
  public selectionChanging = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {}
  };
  
  public selectionChanged = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {}
  };

  public formatItem = {
    addHandler: (handler: (s: any, e: FormatItemEventArgs) => void) => {}
  };

  public beginningEdit = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {}
  };

  // Methods
  public invalidate(fullUpdate?: boolean): void {}
  public autoSizeRow(index: number, extra?: boolean): void {}
  public autoSizeColumn(index: number, extra?: boolean): void {}
  public scrollIntoView(row: number, column: number, animate?: boolean): void {}
  public hitTest(pt: any): { 
    range: { equals: (range: any) => boolean },
    cellType: CellType,
    row: number,
    col: number
  } {
    return {
      range: { equals: (range: any) => false },
      cellType: CellType.Cell,
      row: 0,
      col: 0
    };
  }
}
