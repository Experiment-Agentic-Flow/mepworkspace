import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChangeUpdate } from "./trackable-change-update";
import { TrackableChangeAddRecord } from "./trackable-change-add-record";
import { TrackableChangeDeleteRecord } from "./trackable-change-delete-record";

describe('TrackableChange', () => {

  describe('TrackableChangeUpdate', () => {
    describe('constructor', () => {
      it('should initialize update changes when a base field is provided', () => {
        let subject = new TrackableChangeUpdate("1", "1", "item", "code");
        expect(subject.changeType).toBe(ChangeType.Update);
        expect(Object.keys(subject.toValues).length).toBe(0);
        subject = new TrackableChangeUpdate("1", "1", "item", "code", "a", "b");
        expect(Object.keys(subject.toValues).length).toBe(1);
        subject = new TrackableChangeUpdate("1", "1", "item", "code", "a", "a");
        expect(Object.keys(subject.toValues).length).toBe(0);
      });
    });

    describe('combine', () => {
      it('should merge field changes from another update', () => {
        let subject = new TrackableChangeUpdate("1", "1", "item", "code");
        subject.addFieldChange("code", "a", "b");
        expect(Object.keys(subject.toValues).length).toBe(1);

        let subject1 = new TrackableChangeUpdate("1", "1", "item", "code1");
        subject1.addFieldChange("code1", "c", "d");

        subject.combine(subject1);
        let keys = Object.keys(subject.toValues);
        expect(keys.length).toBe(2);
        expect(keys.indexOf('code1') != -1).toBeTruthy();
        expect(keys.indexOf('code') != -1).toBeTruthy();
        expect(subject.toValues['code']).toBe('b');
        expect(subject.toValues.code1).toBe('d');

        keys = Object.keys(subject.fromValues);
        expect(keys.length).toBe(2);
        expect(keys.indexOf('code1') != -1).toBeTruthy();
        expect(keys.indexOf('code') != -1).toBeTruthy();
        expect(subject.fromValues.code).toBe('a');
        expect(subject.fromValues['code1']).toBe('c');

        subject.addFieldChange("code2", "e", "f");
        expect(subject.toString()).toBeDefined();
      });
    });

    describe('addFieldChange', () => {
      it('should update value maps for coverage-only branches', () => { // COVERAGE_ONLY
        const subject = new TrackableChangeUpdate("id", 'id', 'typeId', '');
        expect(subject.baseChangeFieldName).toBeDefined();

        subject.addFieldChange('code1', undefined, 'a');
        subject.addFieldChange('code2', 'b', undefined);
        subject.toString();
      });
    });
  });

  describe('TrackableChangeAddRecord', () => {
    describe('constructor', () => {
      it('should assign the added record and change type', () => {
        let item = {id: "1" , typeId:"Est-Item"}
        let subject = new TrackableChangeAddRecord(item);
        expect(subject.addedRecord).toBe(item);
        expect(subject.changeType).toBe(ChangeType.Add);
      });
    });
  });

  describe('TrackableChangeDeleteRecord', () => {
    describe('constructor', () => {
      it('should assign the deleted record and change type', () => {
        let item = {id: "1", typeId:"Est-Item"}
        let subject = new TrackableChangeDeleteRecord(item);
        expect(subject.deletedRecord).toBe(item);
        expect(subject.changeType).toBe(ChangeType.Delete);
      });
    });
  });

});
