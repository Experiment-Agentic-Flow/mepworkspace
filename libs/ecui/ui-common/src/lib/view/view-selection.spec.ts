import { ViewSelection, SelectionCellRange } from './view-selection';

describe('ViewSelection', () => {
    describe('general', () => {
        it('should exercise selection helpers when validating coverage paths', () => { // COVERAGE_ONLY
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
});