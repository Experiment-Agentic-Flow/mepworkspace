import { ConditionUtils } from './condition-utils';
import { ConditionCriteria, ConditionInfo } from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

describe('ConditionUtils', () => {
  let nameCondition: ConditionInfo;
  let qtyCondition: ConditionInfo;
  let isDeletedCondition: ConditionInfo;

  beforeEach(() => {
    jest.resetAllMocks();
    nameCondition = {
      fieldName: 'name',
      fieldDisplayName: 'Name',
      dataType: DataType.String,
      criteria: ConditionCriteria.EqualTo,
      value: 'hello',
      value2: undefined,
      compareToOtherFieldName: undefined,
      matchCase: false,
      booleanOr: false,
      not: false,
      setOfValues: [],
    };
    qtyCondition = {
      fieldName: 'qty',
      fieldDisplayName: 'Quantity',
      dataType: DataType.Number,
      criteria: ConditionCriteria.EqualTo,
      value: 5,
      value2: undefined,
      compareToOtherFieldName: undefined,
      matchCase: false,
      booleanOr: false,
      not: false,
      setOfValues: [],
    };
    isDeletedCondition = {
      fieldName: 'isDeleted',
      fieldDisplayName: 'Is Deleted',
      dataType: DataType.Boolean,
      criteria: ConditionCriteria.EqualTo,
      value: true,
      value2: undefined,
      compareToOtherFieldName: undefined,
      matchCase: false,
      booleanOr: false,
      not: true,
      setOfValues: [],
    };
  });

  describe('recordMatchesConditions', () => {
    describe('String field matching', () => {
      it('should return true when string field matches condition value when using EqualTo criteria', () => {
        const dataItem = { name: 'hello', qty: 5, isDeleted: false };
        expect(
          ConditionUtils.recordMatchesConditions(dataItem, [nameCondition, qtyCondition, isDeletedCondition])
        ).toBe(true);
      });

      it('should return false when string field equals condition value when using NotEqualTo criteria', () => {
        nameCondition.criteria = ConditionCriteria.NotEqualTo;
        const dataItem = { name: 'hello', qty: 5, isDeleted: false };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return false when string field equals condition value when using LessThan criteria', () => {
        nameCondition.criteria = ConditionCriteria.LessThan;
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return false when string field equals condition value when using GreaterThan criteria', () => {
        nameCondition.criteria = ConditionCriteria.GreaterThan;
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return true when string field equals condition value when using LessThanOrEqualTo criteria', () => {
        nameCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return true when string field equals condition value when using GreaterThanOrEqualTo criteria', () => {
        nameCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return true when string field ends with condition value when using EndsWith criteria', () => {
        nameCondition.criteria = ConditionCriteria.EndsWith;
        nameCondition.value = 'lo';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return false when string field does not end with condition value when using EndsWith criteria', () => {
        nameCondition.criteria = ConditionCriteria.EndsWith;
        nameCondition.value = 'lol';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return true when string field begins with condition value when using BeginsWith criteria', () => {
        nameCondition.criteria = ConditionCriteria.BeginsWith;
        nameCondition.value = 'hell';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return false when string field does not begin with condition value when using BeginsWith criteria', () => {
        nameCondition.criteria = ConditionCriteria.BeginsWith;
        nameCondition.value = 'help';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return true when string field contains condition value when using Contains criteria', () => {
        nameCondition.criteria = ConditionCriteria.Contains;
        nameCondition.value = 'll';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return false when string field does not contain condition value when using Contains criteria', () => {
        nameCondition.criteria = ConditionCriteria.Contains;
        nameCondition.value = 'lol';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return true when string field is within range when using Between criteria', () => {
        nameCondition.criteria = ConditionCriteria.Between;
        nameCondition.value = 'hello';
        nameCondition.value2 = 'help';
        const dataItem = { name: 'helm' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return false when string field is outside range when using Between criteria', () => {
        nameCondition.criteria = ConditionCriteria.Between;
        nameCondition.value = 'hello';
        nameCondition.value2 = 'help';
        const dataItem = { name: 'goodbye' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(false);
      });

      it('should return true when string field has a value when using IsAssigned criteria', () => {
        nameCondition.criteria = ConditionCriteria.IsAssigned;
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return true when compareTo is empty string when using BeginsWith criteria', () => {
        nameCondition.criteria = ConditionCriteria.BeginsWith;
        nameCondition.value = '';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return true when compareTo is empty string when using EndsWith criteria', () => {
        nameCondition.criteria = ConditionCriteria.EndsWith;
        nameCondition.value = '';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });

      it('should return true when compareTo is empty string when using Contains criteria', () => {
        nameCondition.criteria = ConditionCriteria.Contains;
        nameCondition.value = '';
        const dataItem = { name: 'hello' };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [nameCondition])).toBe(true);
      });
    });

    describe('Number field matching', () => {
      it('should return true when number field equals condition value when using EqualTo criteria', () => {
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(true);
      });

      it('should return false when number field equals condition value when using NotEqualTo criteria', () => {
        qtyCondition.criteria = ConditionCriteria.NotEqualTo;
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(false);
      });

      it('should return false when number field equals condition value when using LessThan criteria', () => {
        qtyCondition.criteria = ConditionCriteria.LessThan;
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(false);
      });

      it('should return false when number field equals condition value when using GreaterThan criteria', () => {
        qtyCondition.criteria = ConditionCriteria.GreaterThan;
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(false);
      });

      it('should return true when number field equals condition value when using LessThanOrEqualTo criteria', () => {
        qtyCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(true);
      });

      it('should return true when number field equals condition value when using GreaterThanOrEqualTo criteria', () => {
        qtyCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(true);
      });

      it('should return true when number field is within range when using Between criteria', () => {
        qtyCondition.criteria = ConditionCriteria.Between;
        qtyCondition.value2 = 7;
        const dataItem = { qty: 5 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(true);
      });

      it('should return false when number field is outside range when using Between criteria', () => {
        qtyCondition.criteria = ConditionCriteria.Between;
        qtyCondition.value2 = 7;
        const dataItem = { qty: 9 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(false);
      });

      it('should return true when number field has a non-zero value when using IsAssigned criteria', () => {
        qtyCondition.criteria = ConditionCriteria.IsAssigned;
        const dataItem = { qty: 9 };
        expect(ConditionUtils.recordMatchesConditions(dataItem, [qtyCondition])).toBe(true);
      });
    });

    describe('Date field matching', () => {
      it('should return true when date field (as number) equals condition value when using EqualTo criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.EqualTo,
          value: dateNowNumber,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(true);
      });

      it('should return false when date field (as number) equals condition value when using NotEqualTo criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.NotEqualTo,
          value: dateNowNumber,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(false);
      });

      it('should return false when date field (as number) equals condition value when using LessThan criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.LessThan,
          value: dateNowNumber,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(false);
      });

      it('should return false when date field (as number) equals condition value when using GreaterThan criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.GreaterThan,
          value: dateNowNumber,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(false);
      });

      it('should return true when date field (as number) equals condition value when using LessThanOrEqualTo criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.LessThanOrEqualTo,
          value: dateNowNumber,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(true);
      });

      it('should return true when date field (as number) equals condition value when using GreaterThanOrEqualTo criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.GreaterThanOrEqualTo,
          value: dateNowNumber,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(true);
      });

      it('should return true when date field (as number) is within range when using Between criteria', () => {
        const dateNowNumber = Date.now();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.Between,
          value: dateNowNumber,
          value2: dateNowNumber,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowNumber }, [condition])).toBe(true);
      });

      it('should return true when date field (as Date object) equals condition value when using EqualTo criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.EqualTo,
          value: dateNowDate,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(true);
      });

      it('should return false when date field (as Date object) equals condition value when using NotEqualTo criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.NotEqualTo,
          value: dateNowDate,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(false);
      });

      it('should return false when date field (as Date object) equals condition value when using LessThan criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.LessThan,
          value: dateNowDate,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(false);
      });

      it('should return false when date field (as Date object) equals condition value when using GreaterThan criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.GreaterThan,
          value: dateNowDate,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(false);
      });

      it('should return true when date field (as Date object) equals condition value when using LessThanOrEqualTo criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.LessThanOrEqualTo,
          value: dateNowDate,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(true);
      });

      it('should return true when date field (as Date object) equals condition value when using GreaterThanOrEqualTo criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.GreaterThanOrEqualTo,
          value: dateNowDate,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(true);
      });

      it('should return true when date field (as Date object) is within range when using Between criteria', () => {
        const dateNowDate = new Date();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.Between,
          value: dateNowDate,
          value2: dateNowDate,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowDate }, [condition])).toBe(true);
      });

      it('should return true when date field (as ISO string) equals condition value when using EqualTo criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.EqualTo,
          value: dateNowString,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(true);
      });

      it('should return false when date field (as ISO string) equals condition value when using NotEqualTo criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.NotEqualTo,
          value: dateNowString,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(false);
      });

      it('should return false when date field (as ISO string) equals condition value when using LessThan criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.LessThan,
          value: dateNowString,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(false);
      });

      it('should return false when date field (as ISO string) equals condition value when using GreaterThan criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.GreaterThan,
          value: dateNowString,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(false);
      });

      it('should return true when date field (as ISO string) equals condition value when using LessThanOrEqualTo criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.LessThanOrEqualTo,
          value: dateNowString,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(true);
      });

      it('should return true when date field (as ISO string) equals condition value when using GreaterThanOrEqualTo criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.GreaterThanOrEqualTo,
          value: dateNowString,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(true);
      });

      it('should return true when date field (as ISO string) is within range when using Between criteria', () => {
        const dateNowString = new Date().toISOString();
        const condition: ConditionInfo = {
          fieldName: 'modifiedOn',
          fieldDisplayName: 'Modified On',
          dataType: DataType.Date,
          criteria: ConditionCriteria.Between,
          value: dateNowString,
          value2: dateNowString,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ modifiedOn: dateNowString }, [condition])).toBe(true);
      });
    });

    describe('Boolean field matching', () => {
      it('should return false when boolean field is false and condition value is true when using NotEqualTo criteria with not flag', () => {
        isDeletedCondition.criteria = ConditionCriteria.NotEqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: false }, [isDeletedCondition])).toBe(false);
      });

      it('should return false when boolean field is string "false" and condition value is true when using NotEqualTo criteria with not flag', () => {
        isDeletedCondition.criteria = ConditionCriteria.NotEqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: 'false' as any }, [isDeletedCondition])).toBe(false);
      });

      it('should return false when boolean field is string "0" and condition value is true when using NotEqualTo criteria with not flag', () => {
        isDeletedCondition.criteria = ConditionCriteria.NotEqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: '0' as any }, [isDeletedCondition])).toBe(false);
      });

      it('should return true when boolean field is string "true" and condition value is true when using NotEqualTo criteria with not flag', () => {
        isDeletedCondition.criteria = ConditionCriteria.NotEqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: 'true' as any }, [isDeletedCondition])).toBe(true);
      });

      it('should return true when boolean field is false and condition value is string "false" when using EqualTo criteria', () => {
        isDeletedCondition.value = 'false' as any;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.EqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: false }, [isDeletedCondition])).toBe(true);
      });

      it('should return true when boolean field is numeric 0 and condition value is numeric 0 when using EqualTo criteria', () => {
        isDeletedCondition.value = 0 as any;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.EqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: 0 as any }, [isDeletedCondition])).toBe(true);
      });

      it('should return true when both boolean field and condition value are undefined when using EqualTo criteria', () => {
        isDeletedCondition.value = undefined;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.EqualTo;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: undefined }, [isDeletedCondition])).toBe(true);
      });

      it('should return false when boolean field is undefined when using IsAssigned criteria', () => {
        isDeletedCondition.value = undefined;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.IsAssigned;
        expect(ConditionUtils.recordMatchesConditions({ isDeleted: undefined }, [isDeletedCondition])).toBe(false);
      });
    });

    describe('Set of Values matching', () => {
      it('should return true when field value is in the set of values when using InSetOfValues criteria', () => {
        const condition: ConditionInfo = {
          fieldName: 'tag',
          fieldDisplayName: 'Tag',
          dataType: DataType.String,
          criteria: ConditionCriteria.InSetOfValues,
          value: undefined,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: ['hello', 'goodbye'],
        };
        expect(ConditionUtils.recordMatchesConditions({ tag: 'hello' }, [condition])).toBe(true);
      });

      it('should return false when field value is not in the set of values when using InSetOfValues criteria', () => {
        const condition: ConditionInfo = {
          fieldName: 'tag',
          fieldDisplayName: 'Tag',
          dataType: DataType.String,
          criteria: ConditionCriteria.InSetOfValues,
          value: undefined,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: ['hello', 'goodbye'],
        };
        expect(ConditionUtils.recordMatchesConditions({ tag: 'help' }, [condition])).toBe(false);
      });

      it('should return false when field value is in the set of values when using InSetOfValues criteria exept for the "not: true"', () => {
        const condition: ConditionInfo = {
          fieldName: 'tag',
          fieldDisplayName: 'Tag',
          dataType: DataType.String,
          criteria: ConditionCriteria.InSetOfValues,
          value: undefined,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: true,
          setOfValues: ['hello', 'goodbye'],
        };
        expect(ConditionUtils.recordMatchesConditions({ tag: 'help' }, [condition])).toBe(true);
      });

      it('should return false when field value is in the set of values and not is true (inversion)', () => {
        const condition: ConditionInfo = {
          fieldName: 'tag',
          fieldDisplayName: 'Tag',
          dataType: DataType.String,
          criteria: ConditionCriteria.InSetOfValues,
          value: undefined,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: true,
          setOfValues: ['hello', 'goodbye'],
        };
        expect(ConditionUtils.recordMatchesConditions({ tag: 'hello' }, [condition])).toBe(false);
      });
    });

    describe('Boolean OR logic', () => {
      it('should return true when both AND conditions match when first condition uses EqualTo and second uses booleanOr', () => {
        qtyCondition.booleanOr = true;
        expect(ConditionUtils.recordMatchesConditions({ name: 'hello', qty: 5 }, [nameCondition, qtyCondition])).toBe(
          true
        );
      });

      it('should return true when first AND condition fails but OR condition matches when name does not match but qty does', () => {
        qtyCondition.booleanOr = true;
        expect(ConditionUtils.recordMatchesConditions({ name: 'help', qty: 5 }, [nameCondition, qtyCondition])).toBe(
          true
        );
      });

      it('should return false when both first AND condition and OR fallback condition fail when neither name nor qty matches', () => {
        qtyCondition.booleanOr = true;
        expect(ConditionUtils.recordMatchesConditions({ name: 'help', qty: 6 }, [nameCondition, qtyCondition])).toBe(
          false
        );
      });

      it('should return true when first AND condition matches even if OR condition fails when name matches but qty does not', () => {
        qtyCondition.booleanOr = true;
        expect(ConditionUtils.recordMatchesConditions({ name: 'hello', qty: 6 }, [nameCondition, qtyCondition])).toBe(
          true
        );
      });

      it('should return true when field value is undefined and condition value is defined when OR condition still matches', () => {
        qtyCondition.booleanOr = true;
        expect(ConditionUtils.recordMatchesConditions({ name: undefined, qty: 5 }, [nameCondition, qtyCondition])).toBe(
          true
        );
      });

      it('should return true when both field value and condition value are undefined when OR evaluates both as matching', () => {
        qtyCondition.booleanOr = true;
        nameCondition.value = undefined;
        expect(ConditionUtils.recordMatchesConditions({ name: undefined, qty: 6 }, [nameCondition, qtyCondition])).toBe(
          true
        );
      });
    });

    describe('Object field matching', () => {
      it('should return true when Object field has a value when using IsAssigned criteria', () => {
        const condition: ConditionInfo = {
          fieldName: 'ref',
          fieldDisplayName: 'ref',
          dataType: DataType.Object,
          criteria: ConditionCriteria.IsAssigned,
          value: undefined,
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ ref: { name: 'hello' } }, [condition])).toBe(true);
      });

      it('should return false when an unknown data type is used when condition cannot be evaluated', () => {
        const condition: ConditionInfo = {
          fieldName: 'name',
          fieldDisplayName: 'name',
          dataType: -1 as any,
          criteria: ConditionCriteria.EqualTo,
          value: '',
          value2: undefined,
          compareToOtherFieldName: undefined,
          matchCase: false,
          booleanOr: false,
          not: false,
          setOfValues: [],
        };
        expect(ConditionUtils.recordMatchesConditions({ name: 'hello' }, [condition])).toBe(false);
      });
    });
  });
});
