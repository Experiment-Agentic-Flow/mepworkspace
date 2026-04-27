import { RowHelper } from "./row-helper";

describe('RowHelper', () => {
    describe('general', () => {
        it('should work', () => {
            const row = {};
            const subject = new RowHelper();
            subject.rowHilited(row);

            expect(subject.hilitingRow).toBeDefined();
            expect(subject.isHiliting(row)).toBeTruthy();

            subject.hoveringRow = row;
            expect(subject.isHovering(row)).toBeTruthy();

            subject.reset();
            expect(subject.hilitingRow).toBeUndefined();
            expect(subject.hoveringRow).toBeUndefined();
        })
    })
})