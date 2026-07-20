import { ViewSelection } from './view-selection';
import { SelectionCellRange } from './selection-cell-range';

describe('ViewSelection', () => {
  describe('general', () => {
    it('should exercise selection helpers when validating coverage paths', () => {
      // COVERAGE_ONLY
      const subject = new ViewSelection(0, 0);
      expect(subject).toBeDefined();

      const clone = ViewSelection.clone(subject);
      expect(clone).toBeDefined();

      // TODO: moveSelectedCellBy
      ViewSelection.moveSelectedCellBy(1, 1, -1, -2, 1, 1, true);
      ViewSelection.moveSelectedCellBy(1, 1, -1, -2, 1, 1, false);
      ViewSelection.moveSelectedCellBy(1, 1, 1, 1, 1, 1, true);
      ViewSelection.moveSelectedCellBy(1, 1, 1, 1, 1, 1, false);

      const range = SelectionCellRange.createColumnSelection(0);
      expect(range.isBlockSelection).toBeFalsy();
      range.setCellSelection(1, 1);
    });
  });

  describe('construction', () => {
    it('should create an empty ranges array when no arguments are provided', () => {
      const subject = new ViewSelection();
      expect(subject.ranges).toHaveLength(0);
    });

    it('should create a single-cell range when row and column indices are provided', () => {
      const subject = new ViewSelection(2, 3);
      expect(subject.ranges).toHaveLength(1);
      expect(subject.ranges[0].row1).toBe(2);
      expect(subject.ranges[0].column1).toBe(3);
      expect(subject.isSingleCell).toBe(true);
    });
  });

  describe('clone', () => {
    it('should return a distinct ViewSelection instance with the same ranges when cloned', () => {
      const original = new ViewSelection(1, 2);
      const clone = ViewSelection.clone(original);

      expect(clone).not.toBe(original);
      expect(clone.ranges).toHaveLength(1);
      expect(clone.ranges[0].row1).toBe(original.ranges[0].row1);
      expect(clone.ranges[0].column1).toBe(original.ranges[0].column1);
    });

    it('should return an empty ViewSelection when source has no ranges', () => {
      const original = new ViewSelection();
      const clone = ViewSelection.clone(original);

      expect(clone.ranges).toHaveLength(0);
    });
  });

  describe('range getter', () => {
    it('should return the first range when ranges are present', () => {
      const subject = new ViewSelection(3, 4);
      expect(subject.range).toBe(subject.ranges[0]);
    });
  });

  describe('selection type detection', () => {
    it('should report isSingleCell as true when there is exactly one single-cell range', () => {
      const subject = new ViewSelection(1, 1);
      expect(subject.isSingleCell).toBe(true);
    });

    it('should report isSingleCell as false when there are no ranges', () => {
      const subject = new ViewSelection();
      expect(subject.isSingleCell).toBe(false);
    });

    it('should report isSingleRowSelection as true when there is one row-only range', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createRowSelection(2));
      expect(subject.isSingleRowSelection).toBe(true);
    });

    it('should report isSingleRowSelection as false when there is a multi-row selection', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createRowSelection(1, 3));
      expect(subject.isSingleRowSelection).toBe(false);
    });

    it('should report isSingleColumnSelection as true when there is one column-only range', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createColumnSelection(2));
      expect(subject.isSingleColumnSelection).toBe(true);
    });

    it('should report isSingleBlockSelection as true when there is one block range', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createCellSelection(0, 0, 2, 2));
      expect(subject.isSingleBlockSelection).toBe(true);
    });

    it('should report isSingleColumnBlockSelection as true when block spans a single column', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createCellSelection(0, 2, 3, 2));
      expect(subject.isSingleColumnBlockSelection).toBe(true);
    });

    it('should report isSingleColumnBlockSelection as false when block spans multiple columns', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createCellSelection(0, 1, 2, 3));
      expect(subject.isSingleColumnBlockSelection).toBe(false);
    });

    it('should report isSingleColumnBlockSelection as false when ranges is empty', () => {
      const subject = new ViewSelection();
      expect(subject.isSingleColumnBlockSelection).toBe(false);
    });

    it('should report isRowSelection as true when all ranges are row selections', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createRowSelection(0));
      subject.ranges.push(SelectionCellRange.createRowSelection(1));
      expect(subject.isRowSelection).toBe(true);
    });

    it('should report isRowSelection as false when ranges are empty', () => {
      const subject = new ViewSelection();
      expect(subject.isRowSelection).toBe(false);
    });

    it('should report isRowSelection as false when any range is not a row selection', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createRowSelection(0));
      subject.ranges.push(SelectionCellRange.createCellSelection(1, 1));
      expect(subject.isRowSelection).toBe(false);
    });

    it('should report isColumnSelection as true when all ranges are column selections', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createColumnSelection(0));
      subject.ranges.push(SelectionCellRange.createColumnSelection(1));
      expect(subject.isColumnSelection).toBe(true);
    });

    it('should report isColumnSelection as false when ranges are empty', () => {
      const subject = new ViewSelection();
      expect(subject.isColumnSelection).toBe(false);
    });

    it('should report isBlockSelection as true when all ranges are block selections', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createCellSelection(0, 0, 2, 2));
      expect(subject.isBlockSelection).toBe(true);
    });

    it('should report isCellOrCellsSelection as true when selection is not row or column type', () => {
      const subject = new ViewSelection(0, 0);
      expect(subject.isCellOrCellsSelection).toBe(true);
    });

    it('should report isCellOrCellsSelection as false when selection is a row selection', () => {
      const subject = new ViewSelection();
      subject.ranges.push(SelectionCellRange.createRowSelection(0));
      expect(subject.isCellOrCellsSelection).toBe(false);
    });
  });

  describe('moveSelectedCellBy', () => {
    it('should move row and column by the given increments when within bounds', () => {
      const result = ViewSelection.moveSelectedCellBy(2, 2, 1, 1, 5, 5, false);
      expect(result).toEqual({ row: 3, column: 3 });
    });

    it('should clamp column to 0 when column goes negative without wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(1, 0, 0, -1, 5, 5, false);
      expect(result).toEqual({ row: 1, column: 0 });
    });

    it('should wrap column to last column and decrement row when column goes negative with wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(1, 0, 0, -1, 5, 5, true);
      expect(result).toEqual({ row: 0, column: 4 });
    });

    it('should clamp column to max index when column exceeds column count without wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(1, 4, 0, 1, 5, 5, false);
      expect(result).toEqual({ row: 1, column: 4 });
    });

    it('should wrap column to 0 and increment row when column exceeds column count with wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(1, 4, 0, 1, 5, 5, true);
      expect(result).toEqual({ row: 2, column: 0 });
    });

    it('should set row to rowCount when row goes negative with wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(0, 2, -1, 0, 5, 5, true);
      expect(result).toEqual({ row: 5, column: 2 });
    });

    it('should clamp row to 0 when row goes negative without wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(0, 2, -1, 0, 5, 5, false);
      expect(result).toEqual({ row: 0, column: 2 });
    });

    it('should keep row at rowCount when incremented row equals rowCount', () => {
      const result = ViewSelection.moveSelectedCellBy(4, 2, 1, 0, 5, 5, false);
      expect(result).toEqual({ row: 5, column: 2 });
    });

    it('should wrap row to 0 when row exceeds rowCount with wrap-around', () => {
      const result = ViewSelection.moveSelectedCellBy(5, 2, 1, 0, 5, 5, true);
      expect(result).toEqual({ row: 0, column: 2 });
    });
  });
});

describe('SelectionCellRange', () => {
  describe('cell selection', () => {
    it('should create a single-cell range when only row and column are provided', () => {
      const range = SelectionCellRange.createCellSelection(2, 3);
      expect(range.row1).toBe(2);
      expect(range.column1).toBe(3);
      expect(range.row2).toBe(2);
      expect(range.column2).toBe(3);
      expect(range.isSingleCell).toBe(true);
      expect(range.isRowSelection).toBe(false);
      expect(range.isColumnSelection).toBe(false);
    });

    it('should create a block range when different row/column span values are provided', () => {
      const range = SelectionCellRange.createCellSelection(0, 0, 3, 4);
      expect(range.isBlockSelection).toBe(true);
      expect(range.isSingleCell).toBe(false);
      expect(range.topRow).toBe(0);
      expect(range.bottomRow).toBe(3);
      expect(range.leftColumn).toBe(0);
      expect(range.rightColumn).toBe(4);
    });
  });

  describe('row selection', () => {
    it('should create a row-only range when row selection factory is used', () => {
      const range = SelectionCellRange.createRowSelection(2);
      expect(range.isRowSelection).toBe(true);
      expect(range.isColumnSelection).toBe(false);
      expect(range.isBlockSelection).toBe(false);
      expect(range.isSingleCell).toBe(false);
    });

    it('should store both row boundaries when a row span is provided', () => {
      const range = SelectionCellRange.createRowSelection(1, 4);
      expect(range.topRow).toBe(1);
      expect(range.bottomRow).toBe(4);
    });
  });

  describe('column selection', () => {
    it('should create a column-only range when column selection factory is used', () => {
      const range = SelectionCellRange.createColumnSelection(3);
      expect(range.isColumnSelection).toBe(true);
      expect(range.isRowSelection).toBe(false);
      expect(range.isBlockSelection).toBe(false);
      expect(range.isSingleCell).toBe(false);
    });

    it('should store both column boundaries when a column span is provided', () => {
      const range = SelectionCellRange.createColumnSelection(1, 4);
      expect(range.leftColumn).toBe(1);
      expect(range.rightColumn).toBe(4);
    });
  });

  describe('clone', () => {
    it('should return a distinct instance with copied row and column values', () => {
      const original = SelectionCellRange.createCellSelection(2, 3, 4, 5);
      const clone = SelectionCellRange.clone(original);

      expect(clone).not.toBe(original);
      expect(clone.row1).toBe(original.row1);
      expect(clone.column1).toBe(original.column1);
      expect(clone.column2).toBe(original.column2);
    });
  });

  describe('topRow / bottomRow', () => {
    it('should return the smaller row as topRow and larger row as bottomRow', () => {
      const range = SelectionCellRange.createCellSelection(5, 0, 2, 0);
      expect(range.topRow).toBe(2);
      expect(range.bottomRow).toBe(5);
    });
  });

  describe('leftColumn / rightColumn', () => {
    it('should return the smaller column as leftColumn and larger column as rightColumn', () => {
      const range = SelectionCellRange.createCellSelection(0, 4, 0, 1);
      expect(range.leftColumn).toBe(1);
      expect(range.rightColumn).toBe(4);
    });
  });
});
