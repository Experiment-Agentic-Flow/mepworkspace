import { ViewInfo, ViewOperationData } from './view-info';
import { ViewSortInfo } from './view-sort-info';
import { ViewConditionInfo } from './view-condition-info';
import { ViewColumnInfo } from './view-column-info';
import { GroupOverrideUtils } from './group-override-utils';
import { GroupOverride } from './group-override';
import { GroupMode } from './group-mode';
import { GrandTotalRowInfo } from './grand-total-row-info';
import { DataType, SortCompareMode, ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { ViewSortOrGroup } from './view-sortorgroup';
import { ViewGroupRec, ViewRecGroupType } from './view-group-rec.interface';

describe('ViewInfo', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('sortsMatch', () => {
    let vs1: ViewSortInfo;
    let vs2: ViewSortInfo;

    beforeEach(() => {
      vs1 = new ViewSortInfo('@', 'test', 'Test', DataType.Number);
      vs2 = new ViewSortInfo('@', 'test2', 'Test2', DataType.Number);
    });

    it('should return true when both arrays contain identical sorts', () => {
      expect(ViewInfo.sortsMatch([vs1], [vs1])).toBe(true);
    });

    it('should return false when arrays have different lengths', () => {
      expect(ViewInfo.sortsMatch([], [vs1])).toBe(false);
    });

    it('should return false when sorts differ', () => {
      expect(ViewInfo.sortsMatch([vs1], [vs2])).toBe(false);
    });

    it('should return true when both arrays are empty', () => {
      expect(ViewInfo.sortsMatch([], [])).toBe(true);
    });
  });

  describe('conditionsMatch', () => {
    let vc1: ViewConditionInfo;
    let vc2: ViewConditionInfo;

    beforeEach(() => {
      vc1 = new ViewConditionInfo('@', 'test', 'Test', DataType.Number);
      vc2 = new ViewConditionInfo('@', 'test2', 'Test2', DataType.Number);
    });

    it('should return true when conditions are identical', () => {
      expect(ViewInfo.conditionsMatch([vc1], [vc1])).toBe(true);
    });

    it('should return false when arrays have different lengths', () => {
      expect(ViewInfo.conditionsMatch([], [vc1])).toBe(false);
    });

    it('should return false when fieldName differs', () => {
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when fieldDisplayName differs', () => {
      vc2.fieldName = vc1.fieldName;
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when dataType differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = DataType.String;
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when criteria differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc2.criteria = ConditionCriteria.LessThan;
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when value differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc2.value = 'a';
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when value2 differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc2.value2 = 'b';
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when matchCase differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc2.matchCase = true;
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when compareToOtherFieldName differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc2.compareToOtherFieldName = 'c';
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when booleanOr differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc2.booleanOr = false;
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('should return false when not differs', () => {
      vc2.fieldName = vc1.fieldName;
      vc2.fieldDisplayName = vc1.fieldDisplayName;
      vc2.dataType = vc1.dataType;
      vc1.not = true;
      expect(ViewInfo.conditionsMatch([vc1], [vc2])).toBe(false);
    });

    it('conditionsMatch InSetOfValues', () => {
      let match: boolean;
      const vcin1 = new ViewConditionInfo('@', 'test', 'Test', DataType.Number);
      const vcin2 = new ViewConditionInfo('@', 'test', 'Test', DataType.Number);
      vcin1.criteria = ConditionCriteria.InSetOfValues;
      vcin2.criteria = ConditionCriteria.InSetOfValues;

      vcin1.setOfValues = [0, 1, 2];
      vcin2.setOfValues = [0, 1, 3];
      // diff values
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeFalsy();

      vcin1.setOfValues = [0, 1, 2];
      vcin2.setOfValues = [0, 1, 2];
      // same values
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeTruthy();

      vcin1.setOfValues = [0, 1, 2];
      vcin2.setOfValues = [2, 1, 0];
      // same values in different order should still match
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeTruthy();

      vcin1.setOfValues = [0, 1, 0];
      vcin2.setOfValues = [0, 1];
      // must be same length, we don't get all fancy here detecting the same values with different counts
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeFalsy();

      vcin1.setOfValues = undefined;
      vcin2.setOfValues = undefined;
      // edge case, both undefined we will call a match
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeTruthy();

      vcin1.setOfValues = [0, 1, 2];
      vcin2.setOfValues = undefined;
      // edge case, one undefined, not a match
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeFalsy();

      vcin1.setOfValues = undefined;
      vcin2.setOfValues = [0, 1, 2];
      // edge case, the other undefined, not a match
      match = ViewInfo.conditionsMatch([vcin1], [vcin2]);
      expect(match).toBeFalsy();
    });
  });

  describe('deepCloneNoTransient', () => {
    it('should produce a deep clone that preserves all properties and restores class instances', () => {
      const col = new ViewColumnInfo('code', 'Code', DataType.String);
      const groupSort = ViewSortOrGroup.createGroupOrSortHeadingTotals(col, undefined, true, 'desc');
      const extraSort = new ViewSortInfo('@', 'test2', 'Test2', DataType.Number);
      const cond1 = new ViewConditionInfo('@', 'test', 'Test', DataType.Number);
      const cond2 = new ViewConditionInfo('@', 'test2', 'Test2', DataType.Number);
      const src = new ViewInfo('test', 'test', 'test', undefined, [col], [groupSort, extraSort], [cond1, cond2]);
      src.grandTotalRowInfo = new GrandTotalRowInfo(true, 'any', ' ');

      const clone = ViewInfo.deepCloneNoTransient(src);

      expect(clone).toBeDefined();
      expect(clone instanceof ViewInfo).toBeTruthy();
      expect(clone.name).toBe(src.name);
      expect(clone.viewRecTypeId).toBe(src.viewRecTypeId);
      expect(clone.descriptionOrNameFieldName).toBe(src.descriptionOrNameFieldName);

      expect(clone.columns.length).toBe(src.columns.length);
      expect(clone.columns[0].fieldName).toBe(src.columns[0].fieldName);
      expect(clone.columns[0] instanceof ViewColumnInfo).toBeTruthy();

      expect(clone.sorts.length).toBe(src.sorts.length);
      expect(clone.sorts[0].recTypeId).toBe(src.sorts[0].recTypeId);
      expect(clone.sorts[0].groupHeadDescripOrName.dataTypeMap).toBeDefined();
      expect(clone.sorts[0] instanceof ViewSortInfo).toBeTruthy();

      expect(clone.conditions.length).toBe(src.conditions.length);
      expect(clone.conditions[0].recTypeId).toBe(src.conditions[0].recTypeId);
      expect(clone.conditions[0] instanceof ViewConditionInfo).toBeTruthy();

      expect(clone.grandTotalRowInfo instanceof GrandTotalRowInfo).toBeTruthy();
      expect(clone.grandTotalRowInfo.showGrandTotal).toBe(src.grandTotalRowInfo.showGrandTotal);
    });

    it('should deep clone rowFormattingRules so the clone does not share references', () => {
      const cond = new ViewConditionInfo('@', 'type', 'Type', DataType.Number, ConditionCriteria.EqualTo, 22);
      const src = new ViewInfo('test', 'test', 'test');
      src.rowFormattingRules = [{ conditions: [cond], matchColumnFieldNames: ['a.*.total'], format: 'P1:Z-' }];

      const clone = ViewInfo.deepCloneNoTransient(src);

      expect(clone.rowFormattingRules).toBeDefined();
      expect(clone.rowFormattingRules).not.toBe(src.rowFormattingRules);
      expect(clone.rowFormattingRules[0]).not.toBe(src.rowFormattingRules[0]);
      expect(clone.rowFormattingRules[0].conditions[0]).not.toBe(cond);
      expect(clone.rowFormattingRules[0].format).toBe('P1:Z-');
      expect(clone.rowFormattingRules[0].matchColumnFieldNames).toEqual(['a.*.total']);
      expect(clone.rowFormattingRules[0].conditions[0].fieldName).toBe('type');
    });
  });

  describe('findInfosForWbsTypes', () => {
    it('should find column indices matching the WBS type code pattern', () => {
      const view = new ViewInfo('id', 'name');
      const codes = ['type'];
      const fieldName = `prefix.${codes[0]}.code`;
      view.columns = [new ViewColumnInfo(fieldName, '', DataType.String), new ViewColumnInfo('', '', DataType.String)];

      const infos = view.findInfosForWbsTypes(codes);

      expect(infos).toBeDefined();
      expect(infos.columns.length).toBe(1);
      expect(infos.columns[0]).toBe(0);
    });

    it('should find sort and condition field names matching the WBS type code pattern', () => {
      const view = new ViewInfo('id', 'name');
      const codes = ['type'];
      const fieldName = `prefix.${codes[0]}.code`;
      view.columns = [];
      view.sorts = [
        new ViewSortInfo('id', fieldName, '', DataType.String),
        new ViewSortInfo('id', '', '', DataType.String),
      ];
      view.conditions = [
        new ViewConditionInfo('id', fieldName, '', DataType.String),
        new ViewConditionInfo('id', '', '', DataType.String),
      ];

      const infos = view.findInfosForWbsTypes(codes);

      expect(infos.sorts.length).toBe(1);
      expect(infos.sorts[0]).toBe(fieldName);
      expect(infos.conditions.length).toBe(1);
      expect(infos.conditions[0]).toBe(fieldName);
    });
  });

  describe('collection mutation', () => {
    let src: ViewInfo;

    beforeEach(() => {
      const col = new ViewColumnInfo('code', 'Code', DataType.String);
      const groupSort = ViewSortOrGroup.createGroupOrSortHeadingTotals(col, undefined, true, 'desc');
      const extraSort = new ViewSortInfo('@', 'test2', 'Test2', DataType.Number);
      const cond1 = new ViewConditionInfo('@', 'test', 'Test', DataType.Number);
      const cond2 = new ViewConditionInfo('@', 'test2', 'Test2', DataType.Number);
      src = new ViewInfo('test', 'test', 'test', undefined, [col], [groupSort, extraSort], [cond1, cond2]);
    });

    it('should return true for hasGrouping and correct count for numberOfGroupsNoGaps when grouped sorts are present', () => {
      expect(src.hasGrouping).toBe(true);
      expect(src.numberOfGroupsNoGaps).toBe(1);
      expect(src.numberOfGroups).toBe(1);
    });

    it('should insert a column at the correct position and return true when index is valid', () => {
      const newCol = new ViewColumnInfo('desc', 'Desc', DataType.String);
      const result = src.insertColumn(newCol, 0);
      expect(result).toBe(true);
      expect(src.columns.length).toBe(2);
      expect(src.columns[0].fieldName).toBe('desc');
      expect(src.columns[1].fieldName).toBe('code');
    });

    it('should move a column to the target position and return true when indices are valid', () => {
      src.insertColumn(new ViewColumnInfo('desc', 'Desc', DataType.String), 0);
      const result = src.moveColumn(1, 0);
      expect(result).toBe(true);
      expect(src.columns[0].fieldName).toBe('code');
      expect(src.columns[1].fieldName).toBe('desc');
    });

    it('should remove a column at the given index and return true when index is valid', () => {
      src.insertColumn(new ViewColumnInfo('desc', 'Desc', DataType.String), 0);
      const result = src.removeColumn(0);
      expect(result).toBe(true);
      expect(src.columns.length).toBe(1);
      expect(src.columns[0].fieldName).toBe('code');
    });

    it('should return false when inserting a column at an out-of-range index', () => {
      const result = src.insertColumn(new ViewColumnInfo('desc', 'Desc', DataType.String), 99);
      expect(result).toBe(false);
      expect(src.columns.length).toBe(1);
    });

    it('should return false when removing a column at an out-of-range index', () => {
      const result = src.removeColumn(99);
      expect(result).toBe(false);
      expect(src.columns.length).toBe(1);
    });

    it('should insert a sort at the correct position and return true when index is valid', () => {
      const newSort = new ViewSortInfo('@', 'desc', 'Desc', DataType.String);
      const result = src.insertSortInfo(newSort, 0);
      expect(result).toBe(true);
      expect(src.sorts.length).toBe(3);
      expect(src.sorts[0].fieldName).toBe('desc');
    });

    it('should move a sort to the target position and return true when indices are valid', () => {
      const initialSecondFieldName = src.sorts[1].fieldName;
      const result = src.moveSortInfo(1, 0);
      expect(result).toBe(true);
      expect(src.sorts[0].fieldName).toBe(initialSecondFieldName);
    });

    it('should remove a sort at the given index and return true when index is valid', () => {
      const initialLength = src.sorts.length;
      const secondSortFieldName = src.sorts[1].fieldName;
      const result = src.removeSortInfo(0);
      expect(result).toBe(true);
      expect(src.sorts.length).toBe(initialLength - 1);
      expect(src.sorts[0].fieldName).toBe(secondSortFieldName);
    });

    it('should insert a condition at the correct position and return true when index is valid', () => {
      const newCond = new ViewConditionInfo('@', 'desc', 'Desc', DataType.String);
      const result = src.insertConditionInfo(newCond, 0);
      expect(result).toBe(true);
      expect(src.conditions.length).toBe(3);
      expect(src.conditions[0].fieldName).toBe('desc');
    });

    it('should move a condition to the target position and return true when indices are valid', () => {
      const initialSecondFieldName = src.conditions[1].fieldName;
      const result = src.moveConditionInfo(1, 0);
      expect(result).toBe(true);
      expect(src.conditions[0].fieldName).toBe(initialSecondFieldName);
    });

    it('should remove a condition at the given index and return true when index is valid', () => {
      const initialLength = src.conditions.length;
      const secondCondFieldName = src.conditions[1].fieldName;
      const result = src.removeConditionInfo(0);
      expect(result).toBe(true);
      expect(src.conditions.length).toBe(initialLength - 1);
      expect(src.conditions[0].fieldName).toBe(secondCondFieldName);
    });

    it('should construct ViewOperationData with the given operation and undefined view and clone when only operation is provided', () => {
      const opData = new ViewOperationData('delete');
      expect(opData.operation).toBe('delete');
      expect(opData.view).toBeUndefined();
      expect(opData.clone).toBeUndefined();
    });
  });
});

describe(GroupOverrideUtils.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('getOverrideFieldName', () => {
    let sort: ViewSortInfo;
    let sorts: ViewSortInfo[];
    const fieldName = 'fieldName';
    const newName = 'newName';

    beforeEach(() => {
      sort = new ViewSortInfo('recTypeId', fieldName, 'displayName', DataType.String);
      sort.groupHeadOverrides = [new GroupOverride(fieldName, DataType.String, newName)];
      sort.groupTailOverrides = sort.groupHeadOverrides;
      sorts = [sort];
    });

    it('should return the override field name when groupType is HeadTotal', () => {
      const viewRec = { level: 0, groupType: ViewRecGroupType.HeadTotal } as ViewGroupRec;
      expect(GroupOverrideUtils.getOverrideFieldName(viewRec, fieldName, sorts)).toBe(newName);
    });

    it('should return the override field name when groupType is Heading', () => {
      const viewRec = { level: 0, groupType: ViewRecGroupType.Heading } as ViewGroupRec;
      expect(GroupOverrideUtils.getOverrideFieldName(viewRec, fieldName, sorts)).toBe(newName);
    });

    it('should return the override field name when groupType is TailTotal', () => {
      const viewRec = { level: 0, groupType: ViewRecGroupType.TailTotal } as ViewGroupRec;
      expect(GroupOverrideUtils.getOverrideFieldName(viewRec, fieldName, sorts)).toBe(newName);
    });
  });
});

describe(ViewSortInfo.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('sortsMatch', () => {
    let sort1: ViewSortInfo;
    let sort2: ViewSortInfo;

    beforeEach(() => {
      sort1 = new ViewSortInfo('recTypeId', 'f1', 'd1', DataType.String);
      sort1.descending = true;
      sort1.separators = 1;
      sort1.grouping = GroupMode.Headings;
      sort1.compareMode = SortCompareMode.NonSmartNumber;

      sort2 = new ViewSortInfo('recTypeId', 'f2', 'd2', DataType.Number);
      sort2.descending = false;
    });

    it('should return false when fieldName differs', () => {
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(false);
    });

    it('should return false when descending differs', () => {
      sort2.fieldName = sort1.fieldName;
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(false);
    });

    it('should return false when dataType differs', () => {
      sort2.fieldName = sort1.fieldName;
      sort2.descending = sort1.descending;
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(false);
    });

    it('should return false when separators differ', () => {
      sort2.fieldName = sort1.fieldName;
      sort2.descending = sort1.descending;
      sort2.dataType = sort1.dataType;
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(false);
    });

    it('should return false when grouping differs', () => {
      sort2.fieldName = sort1.fieldName;
      sort2.descending = sort1.descending;
      sort2.dataType = sort1.dataType;
      sort2.separators = sort1.separators;
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(false);
    });

    it('should return false when compareMode differs', () => {
      sort2.fieldName = sort1.fieldName;
      sort2.descending = sort1.descending;
      sort2.dataType = sort1.dataType;
      sort2.separators = sort1.separators;
      sort2.grouping = sort1.grouping;
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(false);
    });

    it('should return true when all fields match', () => {
      sort2.fieldName = sort1.fieldName;
      sort2.descending = sort1.descending;
      sort2.dataType = sort1.dataType;
      sort2.separators = sort1.separators;
      sort2.grouping = sort1.grouping;
      sort2.compareMode = sort1.compareMode;
      expect(ViewSortInfo.sortsMatch(sort1, sort2)).toBe(true);
    });
  });
});

describe('GrandTotalRowInfo', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('getRowText', () => {
    it('should return "Grand Total" when displayAs is a non-empty string', () => {
      const subject = new GrandTotalRowInfo(true, 'any', ' ');
      expect(subject.getRowText(undefined, undefined)).toBe('Grand Total');
    });

    it('should return empty string when displayAs is empty and displayAsIsCurlyKeys is false', () => {
      const subject = new GrandTotalRowInfo(true, 'any', '', false);
      expect(subject.getRowText(undefined, undefined)).toBe('');
    });
  });
});
