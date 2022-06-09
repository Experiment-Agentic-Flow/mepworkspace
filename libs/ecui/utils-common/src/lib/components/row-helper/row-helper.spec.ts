import { RowHelper } from "./row-helper";

describe('RowHelper', () => {
    it('should work', () => {
        const row = {};
        const subject = new RowHelper();
        subject.rowHilited(row);

        expect(subject.hilitingRow).toBeDefined();
        expect(subject.isHiliting(row)).toBeTrue();

        subject.hoveringRow = row;
        expect(subject.isHovering(row)).toBeTrue();

        subject.reset();
        expect(subject.hilitingRow).toBeUndefined();
        expect(subject.hoveringRow).toBeUndefined();
    })
})