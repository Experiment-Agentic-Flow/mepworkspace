import { RowHelper } from './row-helper';

describe('RowHelper', () => {
  let subject: RowHelper;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new RowHelper();
  });

  describe('rowHilited', () => {
    it('should set hilitingRow when rowHilited is called', () => {
      const row = { id: 1 };
      subject.rowHilited(row);
      expect(subject.hilitingRow).toBe(row);
    });
  });

  describe('isHiliting', () => {
    it('should return true when row is the hiliting row', () => {
      const row = { id: 1 };
      subject.rowHilited(row);
      expect(subject.isHiliting(row)).toBe(true);
    });

    it('should return false when row is not the hiliting row', () => {
      const row = { id: 1 };
      const otherRow = { id: 2 };
      subject.rowHilited(row);
      expect(subject.isHiliting(otherRow)).toBe(false);
    });

    it('should return false when no row has been hilited', () => {
      const row = { id: 1 };
      expect(subject.isHiliting(row)).toBe(false);
    });
  });

  describe('isHovering', () => {
    it('should return true when row matches hoveringRow', () => {
      const row = { id: 1 };
      subject.hoveringRow = row;
      expect(subject.isHovering(row)).toBe(true);
    });

    it('should return false when row does not match hoveringRow', () => {
      const row = { id: 1 };
      const otherRow = { id: 2 };
      subject.hoveringRow = row;
      expect(subject.isHovering(otherRow)).toBe(false);
    });

    it('should return false when no row is hovering', () => {
      const row = { id: 1 };
      expect(subject.isHovering(row)).toBe(false);
    });
  });

  describe('reset', () => {
    it('should clear hilitingRow and hoveringRow when reset is called', () => {
      const row = { id: 1 };
      subject.rowHilited(row);
      subject.hoveringRow = row;

      subject.reset();

      expect(subject.hilitingRow).toBeUndefined();
      expect(subject.hoveringRow).toBeUndefined();
    });
  });
});
