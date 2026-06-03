import { ViewRow, ViewGroupRow, ViewGroupEndRow } from './view-row';

describe('ViewRow', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('isNormalRow', () => {
    it('should return true for isNormalRow when row is a standard ViewRow', () => {
      expect(ViewRow.isNormalRow(new ViewRow())).toBeTruthy();
    });

    it('should return false for isNormalRow when row is a ViewGroupEndRow', () => {
      expect(ViewRow.isNormalRow(new ViewGroupEndRow())).toBeFalsy();
    });

    it('should return false for isNormalRow when row is a ViewGroupRow', () => {
      expect(ViewRow.isNormalRow(new ViewGroupRow())).toBeFalsy();
    });

    it('should return false for isNormalRow when row is undefined', () => {
      expect(ViewRow.isNormalRow(undefined)).toBeFalsy();
    });

    it('should return true for isPaddingRow when row was created as padding row', () => {
      const paddingRow = ViewRow.createPaddingRow();
      expect(ViewRow.isPaddingRow(paddingRow)).toBeTruthy();
    });

    it('should return false for isPaddingRow when row is a regular ViewRow', () => {
      expect(ViewRow.isPaddingRow(new ViewRow())).toBeFalsy();
    });

    it('should return true for isEmptyBottomRow when row was created as empty bottom row', () => {
      const emptyRow = ViewRow.createEmptyBottomRow();
      expect(ViewRow.isEmptyBottomRow(emptyRow)).toBeTruthy();
    });

    it('should return false for isEmptyBottomRow when row is a regular ViewRow', () => {
      expect(ViewRow.isEmptyBottomRow(new ViewRow())).toBeFalsy();
    });

    it('should return true for isDummyRow when row is a padding row', () => {
      expect(ViewRow.isDummyRow(ViewRow.createPaddingRow())).toBeTruthy();
    });

    it('should return true for isDummyRow when row is an empty bottom row', () => {
      expect(ViewRow.isDummyRow(ViewRow.createEmptyBottomRow())).toBeTruthy();
    });

    it('should return false for isDummyRow when row is a regular ViewRow', () => {
      expect(ViewRow.isDummyRow(new ViewRow())).toBeFalsy();
    });

    it('should return true for isGroupRow when row is a ViewGroupRow', () => {
      expect(ViewRow.isGroupRow(new ViewGroupRow())).toBeTruthy();
    });

    it('should return true for isGroupRow when row is a ViewGroupEndRow', () => {
      expect(ViewRow.isGroupRow(new ViewGroupEndRow())).toBeTruthy();
    });

    it('should return false for isGroupRow when row is a regular ViewRow', () => {
      expect(ViewRow.isGroupRow(new ViewRow())).toBeFalsy();
    });

    it('should return true for isDataItemRow when row has a dataItem', () => {
      const row = new ViewRow({ id: 1 });
      expect(ViewRow.isDataItemRow(row)).toBeTruthy();
    });

    it('should return false for isDataItemRow when row is a padding row', () => {
      expect(ViewRow.isDataItemRow(ViewRow.createPaddingRow())).toBeFalsy();
    });
  });
});

describe('ViewGroupRow', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should be identified as a collapsable group row', () => {
    const subject = new ViewGroupRow();
    expect(subject.isGroupRow).toBeTruthy();
    expect(subject.isCollapsableGroupRow).toBeTruthy();
  });

  describe('toggleCollapsed', () => {
    it('should not throw when toggleCollapsed is called', () => {
      const subject = new ViewGroupRow();
      expect(() => subject.toggleCollapsed()).not.toThrow();
    });

    it('should not throw when toggleCollapsed is called with a groupFooterRow assigned', () => {
      const subject = new ViewGroupRow();
      subject.groupFooterRow = new ViewGroupEndRow();
      expect(() => subject.toggleCollapsed()).not.toThrow();
    });
  });
});

describe('ViewGroupEndRow', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should be identified as a group row but not collapsable', () => {
    const subject = new ViewGroupEndRow();
    expect(subject.isGroupRow).toBeTruthy();
    expect(subject.isCollapsableGroupRow).toBeFalsy();
  });

  describe('toggleCollapsed', () => {
    it('should do nothing when groupHeaderRow is not set', () => {
      const subject = new ViewGroupEndRow();
      expect(() => subject.toggleCollapsed()).not.toThrow();
    });

    it('should toggle groupHeaderRow isCollapsed when header exists and isCollapsed starts as false', () => {
      const subject = new ViewGroupEndRow();
      subject.groupHeaderRow = new ViewGroupRow();
      subject.groupHeaderRow.isCollapsed = false;
      subject.toggleCollapsed();
      expect(subject.groupHeaderRow.isCollapsed).toBeFalsy();
    });
  });
});
