import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChangeUpdate } from "./trackable-change-update";
import { TrackableChangeAddRecord } from "./trackable-change-add-record";
import { TrackableChangeDeleteRecord } from "./trackable-change-delete-record";

describe('TrackableChange', () => {

  describe('TrackableChangeUpdate', () => {
    describe('constructor', () => {
      it('should set changeType to Update and empty value maps when created with base field name only', () => {
        const subject = new TrackableChangeUpdate("row1", "rec1", "item", "code");

        expect(subject.changeType).toBe(ChangeType.Update);
        expect(subject.changeMethod).toBe(ChangeMethod.Unknown);
        expect(subject.idOfRow).toBe("row1");
        expect(subject.idOfRecord).toBe("rec1");
        expect(subject.typeIdOfRecord).toBe("item");
        expect(subject.baseChangeFieldName).toBe("code");
        expect(subject.fromValues).toEqual({});
        expect(subject.toValues).toEqual({});
      });

      it('should populate value maps when created with different old and new values', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code", "a", "b");

        expect(subject.baseChangeFieldName).toBe("code");
        expect(subject.fromValues).toEqual({ code: "a" });
        expect(subject.toValues).toEqual({ code: "b" });
      });

      it('should not populate value maps when created with identical old and new values', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code", "a", "a");

        expect(subject.fromValues).toEqual({});
        expect(subject.toValues).toEqual({});
      });

      it('should set baseChangeFieldName to empty string and leave value maps empty when created with empty field name', () => {
        const subject = new TrackableChangeUpdate("id", "id", "typeId", "");

        expect(subject.baseChangeFieldName).toBe("");
        expect(subject.fromValues).toEqual({});
        expect(subject.toValues).toEqual({});
        expect(subject.changeType).toBe(ChangeType.Update);
        expect(subject.changeMethod).toBe(ChangeMethod.Unknown);
      });
    });

    describe('addFieldChange', () => {
      it('should add from and to values when previous and current values differ', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code");

        subject.addFieldChange("field1", "old", "new");

        expect(subject.fromValues).toEqual({ field1: "old" });
        expect(subject.toValues).toEqual({ field1: "new" });
      });

      it('should not add values when previous and current values are identical', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code");

        subject.addFieldChange("field1", "same", "same");

        expect(subject.fromValues).toEqual({});
        expect(subject.toValues).toEqual({});
      });

      it('should track change from undefined to a defined value', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code");

        subject.addFieldChange("code1", undefined, "a");

        expect(subject.fromValues).toEqual({ code1: undefined });
        expect(subject.toValues).toEqual({ code1: "a" });
      });

      it('should track change from a defined value to undefined', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code");

        subject.addFieldChange("code2", "b", undefined);

        expect(subject.fromValues).toEqual({ code2: "b" });
        expect(subject.toValues).toEqual({ code2: undefined });
      });
    });

    describe('combine', () => {
      it('should merge toValues and fromValues from another update when combined', () => {
        // Arrange
        const subject = new TrackableChangeUpdate("1", "1", "item", "code");
        subject.addFieldChange("code", "a", "b");
        const other = new TrackableChangeUpdate("1", "1", "item", "code1");
        other.addFieldChange("code1", "c", "d");

        // Act
        subject.combine(other);

        // Assert
        expect(subject.toValues).toEqual({ code: 'b', code1: 'd' });
        expect(subject.fromValues).toEqual({ code: 'a', code1: 'c' });
      });
    });

    describe('toString', () => {
      it('should include baseFieldName and field change details when changes exist', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "code", "a", "b");
        subject.addFieldChange("code2", "e", "f");

        const result = subject.toString();

        expect(result).toContain("baseFieldName: code");
        expect(result).toContain("a");
        expect(result).toContain("b");
        expect(result).toContain("code2");
      });

      it('should include field names in output when values contain undefined entries', () => {
        const subject = new TrackableChangeUpdate("1", "1", "item", "");
        subject.addFieldChange("code1", undefined, "a");
        subject.addFieldChange("code2", "b", undefined);

        const result = subject.toString();

        expect(result).toContain("code1");
        expect(result).toContain("code2");
      });
    });
  });

  describe('TrackableChangeAddRecord', () => {
    describe('constructor', () => {
      it('should assign the added record and set changeType to Add when created', () => {
        const item = { id: "1", typeId: "Est-Item" };

        const subject = new TrackableChangeAddRecord(item);

        expect(subject.addedRecord).toBe(item);
        expect(subject.changeType).toBe(ChangeType.Add);
        expect(subject.changeMethod).toBe(ChangeMethod.Unknown);
        expect(subject.idOfRow).toBe("");
        expect(subject.idOfRecord).toBe("1");
        expect(subject.typeIdOfRecord).toBe("Est-Item");
      });

      it('should use provided changeMethod when specified', () => {
        const item = { id: "1", typeId: "Est-Item" };

        const subject = new TrackableChangeAddRecord(item, ChangeMethod.RowAdd);

        expect(subject.changeMethod).toBe(ChangeMethod.RowAdd);
      });
    });
  });

  describe('TrackableChangeDeleteRecord', () => {
    describe('constructor', () => {
      it('should assign the deleted record and set changeType to Delete when created', () => {
        const item = { id: "1", typeId: "Est-Item" };

        const subject = new TrackableChangeDeleteRecord(item);

        expect(subject.deletedRecord).toBe(item);
        expect(subject.changeType).toBe(ChangeType.Delete);
        expect(subject.changeMethod).toBe(ChangeMethod.Unknown);
        expect(subject.idOfRow).toBe("");
        expect(subject.idOfRecord).toBe("1");
        expect(subject.typeIdOfRecord).toBe("Est-Item");
      });

      it('should use provided changeMethod when specified', () => {
        const item = { id: "1", typeId: "Est-Item" };

        const subject = new TrackableChangeDeleteRecord(item, ChangeMethod.RowDelete);

        expect(subject.changeMethod).toBe(ChangeMethod.RowDelete);
      });
    });
  });

});
