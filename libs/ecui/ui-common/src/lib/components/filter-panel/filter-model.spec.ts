import { ConditionCriteria } from "@hcworkspace/ecui/utils-common-model";
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FilterModel } from './filter-model';
import { FilterConditionTypes, NoneCondition, EmptyCondition, ContainCondition, StartWithCondition, EndWithCondition, GreaterCondition, GreaterEqualCondition, LessCondition, LessEqualCondition, EqualCondition, NotEqualCondition, BetweenCondition, NotEmptyCondition, IsTrueCondition, IsFalseCondition } from '../filters/filter-conditions/filter-conditions';
import { ViewConditionInfo } from '../../view/view-info';

describe(FilterModel.name, () => {

    describe('fromInfo', () => {
        it('fromInfo - dataType', () => {
            const vci = new ViewConditionInfo("typeId", 'code', 'Code', DataType.String);
            let fm = FilterModel.fromInfo(vci);

            expect(fm).toBeDefined();
            expect(fm.isHidden).toBeFalsy();
            expect(fm.filterSource).toBeDefined();
            expect(fm.filterSource.useCondition).toBeTruthy();
            expect(fm.filterSource.dataType).toBe(DataType.String);
            expect(fm.filterSource.conditionId).toBe('NotEmpty');

            const cdTypes = [DataType.Number, DataType.Date, DataType.Boolean];
            const dTypes = [DataType.Number, DataType.Date, DataType.Boolean];
            for (let i = 0; i < dTypes.length; i++) {
                vci.dataType = dTypes[i];
                fm = FilterModel.fromInfo(vci);
                expect(fm.filterSource.dataType).toBe(cdTypes[i]);
            }

            vci.value = "true";
            fm = FilterModel.fromInfo(vci);

            vci.dataType = DataType.String;
            vci.value = "abc";
            fm = FilterModel.fromInfo(vci);

            vci.dataType = DataType.Object;
            fm = FilterModel.fromInfo(vci);
        });

        it('fromInfo - criteria', () => {
            const criterias = [
                ConditionCriteria.Contains, ConditionCriteria.BeginsWith, ConditionCriteria.EndsWith,
                ConditionCriteria.LessThan, ConditionCriteria.LessThanOrEqualTo, ConditionCriteria.GreaterThanOrEqualTo, ConditionCriteria.GreaterThan,
                ConditionCriteria.Between, ConditionCriteria.EqualTo, ConditionCriteria.NotEqualTo
            ];
            const ids = [
                'Contain', 'StartWith', 'EndWith',
                'Less', 'LessEqual', 'GreaterEqual', 'Greater',
                'Between', 'Equal', 'NotEqual'
            ];

            for (let i = 0; i < criterias.length; i++) {
                const vci = new ViewConditionInfo("typeId", 'code', 'Code', DataType.String, criterias[i], '0');
                const fm = FilterModel.fromInfo(vci);
                expect(fm.filterSource.conditionId).toBe(ids[i]);
                expect(fm.filterSource.conditionValue).toBe('0');
            }

            const vci = new ViewConditionInfo("typeId", 'code', 'Code', DataType.String, ConditionCriteria.EqualTo, '0');
            vci.value2 = "b";
            FilterModel.fromInfo(vci);
        });
    });

    describe('updateCondition', () => {
        it('updateCondition', () => {
            const fcTypes = [
                FilterConditionTypes.None, FilterConditionTypes.Empty, FilterConditionTypes.Contain, FilterConditionTypes.StartWith,
                FilterConditionTypes.EndWith, /*FilterConditionTypes.Exact, */FilterConditionTypes.Greater, FilterConditionTypes.GreaterEqual,
                FilterConditionTypes.Less, FilterConditionTypes.LessEqual, FilterConditionTypes.Equal, FilterConditionTypes.NotEqual,
                FilterConditionTypes.Between, FilterConditionTypes.NotEmpty
            ];
            const criterias = [
                ConditionCriteria.None, ConditionCriteria.IsAssigned, ConditionCriteria.Contains, ConditionCriteria.BeginsWith,
                ConditionCriteria.EndsWith, /*ConditionCriteria.EqualTo, */ConditionCriteria.GreaterThan, ConditionCriteria.GreaterThanOrEqualTo,
                ConditionCriteria.LessThan, ConditionCriteria.LessThanOrEqualTo, ConditionCriteria.EqualTo, ConditionCriteria.NotEqualTo,
                ConditionCriteria.Between
            ];

            let fm = new FilterModel();
            fm.updateCondition();

            for (let i = 0; i < fcTypes.length; i++) {
                const vci = new ViewConditionInfo("typeId", 'code', 'Code', DataType.String);
                const fm = FilterModel.fromInfo(vci);

                switch(fcTypes[i]) {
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
                expect(fm.condition.criteria).toBe(i === fcTypes.length-1? 9: criterias[i]);
            }

            //To cover some more branches
            let vci = new ViewConditionInfo("typeId", 'code', 'Code', DataType.String, ConditionCriteria.Contains);
            vci.not = true;
            fm = FilterModel.fromInfo(vci);
            expect(fm.filterSource.conditionId).toEqual('NotContain');

            vci.criteria = ConditionCriteria.Between;
            fm = FilterModel.fromInfo(vci);
            expect(fm.filterSource.conditionId).toEqual('NotBetween');

            vci.criteria = ConditionCriteria.EqualTo;
            fm = FilterModel.fromInfo(vci);
            expect(fm.filterSource.conditionId).toEqual('NotEqual');

            // vci.criteria = ConditionCriteria.NotEqualTo;
            // fm = FilterModel.fromInfo(vci);
            // expect(fm.filterSource.conditionId).toEqual('Equal');

            // vci.criteria = ConditionCriteria.IsAssigned;
            // fm = FilterModel.fromInfo(vci);
            // expect(fm.filterSource.conditionId).toEqual('Empty');
        });

        it('updateCondition extra', () => { // COVERAGE_ONLY
            let vci: ViewConditionInfo;
            vci = new ViewConditionInfo("typeId", 'fieldName', 'DisplayName', DataType.Number, ConditionCriteria.Between);
            expect(vci).toBeDefined();

            let fm = FilterModel.fromInfo(vci);
            fm.filterSource.condition = new BetweenCondition();
            fm.filterSource.condition.input1 = '1';
            fm.filterSource.condition.input2 = '2';
            fm.updateCondition();

            vci = new ViewConditionInfo("typeId", 'fieldName', 'DisplayName', DataType.String, ConditionCriteria.Between);
            fm = FilterModel.fromInfo(vci);
            fm.filterSource.condition = new BetweenCondition();
            fm.filterSource.condition.input1 = 'abc';
            fm.filterSource.condition.input2 = 'def';
            fm.updateCondition();

            vci = new ViewConditionInfo("typeId", 'fieldName', 'DisplayName', DataType.Date, ConditionCriteria.Between);
            fm = FilterModel.fromInfo(vci);
            fm.filterSource.condition = new BetweenCondition();
            fm.filterSource.condition.input1 = '6/1/2021';
            fm.filterSource.condition.input2 = '6/7/2021';
            fm.updateCondition();

            vci = new ViewConditionInfo("typeId", 'fieldName', 'DisplayName', DataType.Boolean, ConditionCriteria.Between);
            fm = FilterModel.fromInfo(vci);
            fm.filterSource.condition = new BetweenCondition();
            fm.filterSource.condition.input1 = 'true';
            fm.filterSource.condition.input2 = 'false';
            fm.updateCondition();

            vci = new ViewConditionInfo("typeId", 'fieldName', 'DisplayName', DataType.Boolean, ConditionCriteria.EqualTo);
            fm = FilterModel.fromInfo(vci);
            fm.filterSource.condition = new IsTrueCondition();
            fm.filterSource.condition.input1 = 'true';
            fm.filterSource.condition.input2 = 'false';
            fm.updateCondition();

            vci = new ViewConditionInfo("typeId", 'fieldName', 'DisplayName', DataType.Boolean, ConditionCriteria.EqualTo);
            fm = FilterModel.fromInfo(vci);
            fm.filterSource.condition = new IsFalseCondition();
            fm.filterSource.condition.input1 = 'true';
            fm.filterSource.condition.input2 = 'false';
            fm.updateCondition();
        });
    });

});
