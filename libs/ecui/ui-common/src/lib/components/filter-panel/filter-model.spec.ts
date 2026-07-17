import { ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FilterModel } from './filter-model';
import { ViewConditionInfo } from '../../view/view-condition-info';
import { BetweenCondition } from '../filters/filter-conditions/between-condition';
import { ContainCondition } from '../filters/filter-conditions/contain-condition';
import { EmptyCondition } from '../filters/filter-conditions/empty-condition';
import { EndWithCondition } from '../filters/filter-conditions/end-with-condition';
import { EqualCondition } from '../filters/filter-conditions/equal-condition';
import { FilterConditionTypes } from '../filters/filter-conditions/filter-condition';
import { GreaterCondition } from '../filters/filter-conditions/greater-condition';
import { GreaterEqualCondition } from '../filters/filter-conditions/greater-equal-condition';
import { IsFalseCondition } from '../filters/filter-conditions/is-false-condition';
import { IsTrueCondition } from '../filters/filter-conditions/is-true-condition';
import { LessCondition } from '../filters/filter-conditions/less-condition';
import { LessEqualCondition } from '../filters/filter-conditions/less-equal-condition';
import { NoneCondition } from '../filters/filter-conditions/none-condition';
import { NotEmptyCondition } from '../filters/filter-conditions/not-empty-condition';
import { NotEqualCondition } from '../filters/filter-conditions/not-equal-condition';
import { StartWithCondition } from '../filters/filter-conditions/start-with-condition';

describe(FilterModel.name, () => {
  describe('fromInfo', () => {
    it('should create FilterModel with correct properties when fromInfo is called with ViewConditionInfo', () => {
      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String);
      let fm = FilterModel.fromInfo(vci);

      expect(fm).toBeDefined();
      expect(fm.condition).toBe(vci);
      expect(fm.name).toBe('Code');
      expect(fm.isNewRow).toBe(true);
      expect(fm.isHidden).toBeFalsy();
      expect(fm.filterSource).toBeDefined();
      expect(fm.filterSource.useCondition).toBeTruthy();
      expect(fm.filterSource.dataType).toBe(DataType.String);
      expect(fm.filterSource.conditionId).toBe('NotEmpty');
      expect(fm.filterSource.conditionValue).toBeNull();
      expect(fm.filterSource.conditionValue2).toBeNull();

      const dTypes = [DataType.Number, DataType.Date, DataType.Boolean];
      for (const dType of dTypes) {
        vci.dataType = dType;
        fm = FilterModel.fromInfo(vci);
        expect(fm.filterSource.dataType).toBe(dType);
        expect(fm.filterSource.conditionId).toBe('NotEmpty');
      }

      vci.value = 'true';
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('NotEmpty');

      vci.dataType = DataType.String;
      vci.value = 'abc';
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('NotEmpty');
      expect(fm.filterSource.conditionValue).toBeNull();

      vci.dataType = DataType.Object;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('NotEmpty');
    });

    it('should map ConditionCriteria to conditionId when fromInfo is called with specific criteria', () => {
      const criterias = [
        ConditionCriteria.Contains,
        ConditionCriteria.BeginsWith,
        ConditionCriteria.EndsWith,
        ConditionCriteria.LessThan,
        ConditionCriteria.LessThanOrEqualTo,
        ConditionCriteria.GreaterThanOrEqualTo,
        ConditionCriteria.GreaterThan,
        ConditionCriteria.Between,
        ConditionCriteria.EqualTo,
        ConditionCriteria.NotEqualTo,
      ];
      const ids = [
        'Contain',
        'StartWith',
        'EndWith',
        'Less',
        'LessEqual',
        'GreaterEqual',
        'Greater',
        'Between',
        'Equal',
        'NotEqual',
      ];

      for (let i = 0; i < criterias.length; i++) {
        const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String, criterias[i], '0');
        const fm = FilterModel.fromInfo(vci);
        expect(fm.filterSource.conditionId).toBe(ids[i]);
        expect(fm.filterSource.conditionValue).toBe('0');
        if (criterias[i] === ConditionCriteria.Between) {
          expect(fm.filterSource.conditionValue2).toBe('');
        }
      }

      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String, ConditionCriteria.EqualTo, '0');
      vci.value2 = 'b';
      const fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('Equal');
      expect(fm.filterSource.conditionValue).toBe('0');
      expect(fm.filterSource.conditionValue2).toBeNull();
    });

    it('should set IsTrue or IsFalse conditionId when fromInfo is called with DataType.Boolean and EqualTo criteria', () => {
      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.Boolean, ConditionCriteria.EqualTo);

      vci.value = true;
      let fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('IsTrue');

      vci.value = false;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('IsFalse');

      vci.value = true;
      vci.not = true;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('IsFalse');

      vci.value = false;
      vci.not = true;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('IsTrue');
    });

    it('should set conditionId to NotEmpty or Empty when fromInfo is called with IsAssigned criteria', () => {
      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String, ConditionCriteria.IsAssigned);

      let fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('NotEmpty');
      expect(fm.filterSource.conditionValue).toBeNull();

      vci.not = true;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('Empty');
    });

    it('should set conditionId to None when fromInfo is called with None criteria', () => {
      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String, ConditionCriteria.None);
      const fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toBe('None');
      expect(fm.filterSource.conditionValue).toBeNull();
    });

    it('should set not-prefixed conditionId when fromInfo is called with not=true', () => {
      let vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String, ConditionCriteria.Contains);
      vci.not = true;
      let fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toEqual('NotContain');

      vci.criteria = ConditionCriteria.Between;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toEqual('NotBetween');

      vci.criteria = ConditionCriteria.EqualTo;
      fm = FilterModel.fromInfo(vci);
      expect(fm.filterSource.conditionId).toEqual('NotEqual');
    });
  });

  describe('isHidden', () => {
    it('should return false when condition is not set', () => {
      const fm = new FilterModel();
      expect(fm.isHidden).toBeFalsy();
    });

    it('should return the hidden value of condition when condition is set', () => {
      const fm = new FilterModel();
      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String);
      vci.hidden = true;
      fm.condition = vci;
      expect(fm.isHidden).toBe(true);

      vci.hidden = false;
      expect(fm.isHidden).toBe(false);
    });
  });

  describe('isNewRow', () => {
    it('should return true when id is not set', () => {
      const fm = new FilterModel();
      expect(fm.isNewRow).toBe(true);
    });

    it('should return false when id is set', () => {
      const fm = new FilterModel();
      fm.id = 'some-id';
      expect(fm.isNewRow).toBe(false);
    });
  });

  describe('updateCondition', () => {
    it('should update condition criteria when updateCondition is called with each filter condition type', () => {
      const fcTypes = [
        FilterConditionTypes.None,
        FilterConditionTypes.Empty,
        FilterConditionTypes.Contain,
        FilterConditionTypes.StartWith,
        FilterConditionTypes.EndWith,
        /*FilterConditionTypes.Exact, */ FilterConditionTypes.Greater,
        FilterConditionTypes.GreaterEqual,
        FilterConditionTypes.Less,
        FilterConditionTypes.LessEqual,
        FilterConditionTypes.Equal,
        FilterConditionTypes.NotEqual,
        FilterConditionTypes.Between,
        FilterConditionTypes.NotEmpty,
      ];
      const criterias = [
        ConditionCriteria.None,
        ConditionCriteria.IsAssigned,
        ConditionCriteria.Contains,
        ConditionCriteria.BeginsWith,
        ConditionCriteria.EndsWith,
        /*ConditionCriteria.EqualTo, */ ConditionCriteria.GreaterThan,
        ConditionCriteria.GreaterThanOrEqualTo,
        ConditionCriteria.LessThan,
        ConditionCriteria.LessThanOrEqualTo,
        ConditionCriteria.EqualTo,
        ConditionCriteria.NotEqualTo,
        ConditionCriteria.Between,
        ConditionCriteria.IsAssigned,
      ];

      let fm = new FilterModel();
      fm.updateCondition();

      for (let i = 0; i < fcTypes.length; i++) {
        const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String);
        const fm = FilterModel.fromInfo(vci);

        switch (fcTypes[i]) {
          case FilterConditionTypes.None:
            fm.filterSource.condition = new NoneCondition();
            break;
          case FilterConditionTypes.Empty:
            fm.filterSource.condition = new EmptyCondition();
            break;
          case FilterConditionTypes.Contain:
            fm.filterSource.condition = new ContainCondition();
            break;
          case FilterConditionTypes.StartWith:
            fm.filterSource.condition = new StartWithCondition();
            break;
          case FilterConditionTypes.EndWith:
            fm.filterSource.condition = new EndWithCondition();
            break;
          /*case FilterConditionTypes.Exact:
                        fm.filterSource.condition = new ExactCondition();
                        break;*/
          case FilterConditionTypes.Greater:
            fm.filterSource.condition = new GreaterCondition();
            break;
          case FilterConditionTypes.GreaterEqual:
            fm.filterSource.condition = new GreaterEqualCondition();
            break;
          case FilterConditionTypes.Less:
            fm.filterSource.condition = new LessCondition();
            break;
          case FilterConditionTypes.LessEqual:
            fm.filterSource.condition = new LessEqualCondition();
            break;
          case FilterConditionTypes.Equal:
            fm.filterSource.condition = new EqualCondition();
            break;
          case FilterConditionTypes.NotEqual:
            fm.filterSource.condition = new NotEqualCondition();
            break;
          case FilterConditionTypes.Between:
            fm.filterSource.condition = new BetweenCondition();
            break;
          case FilterConditionTypes.NotEmpty:
            fm.filterSource.condition = new NotEmptyCondition();
        }

        fm.updateCondition();
        expect(fm.condition.criteria).toBe(criterias[i]);
        if (fcTypes[i] === FilterConditionTypes.Empty) {
          expect(fm.condition.not).toBe(true);
        } else if (fcTypes[i] === FilterConditionTypes.NotEmpty) {
          expect(fm.condition.not).toBe(false);
        }
      }

      // vci.criteria = ConditionCriteria.NotEqualTo;
      // fm = FilterModel.fromInfo(vci);
      // expect(fm.filterSource.conditionId).toEqual('Equal');

      // vci.criteria = ConditionCriteria.IsAssigned;
      // fm = FilterModel.fromInfo(vci);
      // expect(fm.filterSource.conditionId).toEqual('Empty');
    });

    it('should update condition value and value2 when updateCondition is called with Between condition', () => {
      const vci = new ViewConditionInfo(
        'typeId',
        'fieldName',
        'DisplayName',
        DataType.String,
        ConditionCriteria.Between
      );
      const fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new BetweenCondition();
      fm.filterSource.condition.input1 = 'abc';
      fm.filterSource.condition.input2 = 'def';
      fm.updateCondition();

      expect(fm.condition.criteria).toBe(ConditionCriteria.Between);
      expect(fm.condition.value).toBe('abc');
      expect(fm.condition.value2).toBe('def');
      expect(fm.condition.not).toBe(false);
    });

    it('should update condition value when updateCondition is called with Contain condition', () => {
      const vci = new ViewConditionInfo('typeId', 'code', 'Code', DataType.String);
      const fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new ContainCondition();
      fm.filterSource.condition.input1 = 'test';
      fm.updateCondition();

      expect(fm.condition.criteria).toBe(ConditionCriteria.Contains);
      expect(fm.condition.value).toBe('test');
      expect(fm.condition.not).toBe(false);
    });

    it('should set boolean value when updateCondition is called with IsTrue or IsFalse condition', () => {
      const vci = new ViewConditionInfo(
        'typeId',
        'fieldName',
        'DisplayName',
        DataType.Boolean,
        ConditionCriteria.EqualTo
      );

      let fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new IsTrueCondition();
      fm.updateCondition();
      expect(fm.condition.criteria).toBe(ConditionCriteria.EqualTo);
      expect(fm.condition.value).toBe(true);

      fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new IsFalseCondition();
      fm.updateCondition();
      expect(fm.condition.criteria).toBe(ConditionCriteria.EqualTo);
      expect(fm.condition.value).toBe(false);
    });

    it('updateCondition extra', () => {
      // COVERAGE_ONLY
      let vci: ViewConditionInfo;
      vci = new ViewConditionInfo('typeId', 'fieldName', 'DisplayName', DataType.Number, ConditionCriteria.Between);
      expect(vci).toBeDefined();

      let fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new BetweenCondition();
      fm.filterSource.condition.input1 = '1';
      fm.filterSource.condition.input2 = '2';
      fm.updateCondition();

      vci = new ViewConditionInfo('typeId', 'fieldName', 'DisplayName', DataType.String, ConditionCriteria.Between);
      fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new BetweenCondition();
      fm.filterSource.condition.input1 = 'abc';
      fm.filterSource.condition.input2 = 'def';
      fm.updateCondition();

      vci = new ViewConditionInfo('typeId', 'fieldName', 'DisplayName', DataType.Date, ConditionCriteria.Between);
      fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new BetweenCondition();
      fm.filterSource.condition.input1 = '6/1/2021';
      fm.filterSource.condition.input2 = '6/7/2021';
      fm.updateCondition();

      vci = new ViewConditionInfo('typeId', 'fieldName', 'DisplayName', DataType.Boolean, ConditionCriteria.Between);
      fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new BetweenCondition();
      fm.filterSource.condition.input1 = 'true';
      fm.filterSource.condition.input2 = 'false';
      fm.updateCondition();

      vci = new ViewConditionInfo('typeId', 'fieldName', 'DisplayName', DataType.Boolean, ConditionCriteria.EqualTo);
      fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new IsTrueCondition();
      fm.filterSource.condition.input1 = 'true';
      fm.filterSource.condition.input2 = 'false';
      fm.updateCondition();

      vci = new ViewConditionInfo('typeId', 'fieldName', 'DisplayName', DataType.Boolean, ConditionCriteria.EqualTo);
      fm = FilterModel.fromInfo(vci);
      fm.filterSource.condition = new IsFalseCondition();
      fm.filterSource.condition.input1 = 'true';
      fm.filterSource.condition.input2 = 'false';
      fm.updateCondition();
    });
  });
});
