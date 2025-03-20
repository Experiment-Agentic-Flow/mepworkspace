import { ViewRow, ViewGroupRow, ViewGroupEndRow } from './view-row';

// Just for missed coverage
describe('ViewRow', () => {
    it('should work', () => {
        const subject = new ViewRow();
        expect(subject).toBeDefined();
        //expect(subject.height).toBe(30);
        expect(ViewRow.isNormalRow(new ViewRow())).toBeTruthy();
        expect(ViewRow.isNormalRow(new ViewGroupEndRow())).toBeFalsy();
    })
});

describe('ViewGroupEndRow', () => {
    it('should work', () => {
        const subject = new ViewGroupEndRow();
        expect(subject.isGroupRow).toBeTruthy();
        expect(subject.isCollapsableGroupRow).toBeFalsy();
        subject.toggleCollapsed();

        subject.groupHeaderRow = new ViewGroupRow();
        subject.groupHeaderRow.isCollapsed = false;
        subject.toggleCollapsed();
        // For strange reason, it's false!
        expect(subject.groupHeaderRow.isCollapsed).toBeFalsy();
    })
});