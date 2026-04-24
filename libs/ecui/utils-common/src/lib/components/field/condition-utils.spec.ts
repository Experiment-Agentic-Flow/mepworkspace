import { ConditionUtils } from "./condition-utils";
import { ConditionCriteria, ConditionInfo } from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

describe('ConditionUtils', () => {
    let nameCondition: ConditionInfo;
    let qtyCondition: ConditionInfo;
    let isDeletedCondition: ConditionInfo;

    beforeEach(() => {
        nameCondition = {fieldName: "name", fieldDisplayName: "Name", dataType: DataType.String, criteria: ConditionCriteria.EqualTo, value: "hello", value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: false, setOfValues: []};
        qtyCondition =  {fieldName: "qty", fieldDisplayName: "Quantity", dataType: DataType.Number, criteria: ConditionCriteria.EqualTo, value: 5, value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: false, setOfValues: []};
        isDeletedCondition = {fieldName: "isDeleted", fieldDisplayName: "Is Deleted", dataType: DataType.Boolean, criteria: ConditionCriteria.EqualTo, value: true, value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: true, setOfValues: []};
    });

    describe('recordMatchesConditions', () => {
    it('should match string', () => {

        const conditionInfos: ConditionInfo[] = [ nameCondition, qtyCondition, isDeletedCondition ];
        expect(conditionInfos.length).toBeTruthy();

        const dataItem = {name: "hello", qty: 5, isDeleted: false};

        let match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        nameCondition.criteria = ConditionCriteria.NotEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        nameCondition.criteria = ConditionCriteria.LessThan;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        nameCondition.criteria = ConditionCriteria.GreaterThan;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        nameCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        nameCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        nameCondition.criteria = ConditionCriteria.EndsWith;
        nameCondition.value = "lo";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        nameCondition.criteria = ConditionCriteria.EndsWith;
        nameCondition.value = "lol";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        nameCondition.criteria = ConditionCriteria.BeginsWith;
        nameCondition.value = "hell";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        nameCondition.criteria = ConditionCriteria.BeginsWith;
        nameCondition.value = "help";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        nameCondition.criteria = ConditionCriteria.Contains;
        nameCondition.value = "ll";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        nameCondition.criteria = ConditionCriteria.Contains;
        nameCondition.value = "lol";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        nameCondition.criteria = ConditionCriteria.Between;
        dataItem.name = "helm";
        nameCondition.value = "hello";
        nameCondition.value2 = "help";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.name = "goodbye";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        dataItem.name = "hello";
        nameCondition.criteria = ConditionCriteria.IsAssigned;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.name = "hello";
        nameCondition.value = ""
        nameCondition.criteria = ConditionCriteria.BeginsWith;
        match = ConditionUtils.recordMatchesConditions(dataItem, [nameCondition]);
        expect(match).toBeTruthy();
        nameCondition.criteria = ConditionCriteria.EndsWith;
        match = ConditionUtils.recordMatchesConditions(dataItem, [nameCondition]);
        expect(match).toBeTruthy();
        nameCondition.criteria = ConditionCriteria.Contains;
        match = ConditionUtils.recordMatchesConditions(dataItem, [nameCondition]);
        expect(match).toBeTruthy();

    });

    it('should match numbers', () => {

        const conditionInfos: ConditionInfo[] = [ nameCondition, qtyCondition, isDeletedCondition ];
        expect(conditionInfos.length).toBeTruthy();

        const dataItem = {name: "hello", qty: 5, isDeleted: false};

        let match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        qtyCondition.criteria = ConditionCriteria.NotEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        qtyCondition.criteria = ConditionCriteria.LessThan;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        qtyCondition.criteria = ConditionCriteria.GreaterThan;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        qtyCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        qtyCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        qtyCondition.criteria = ConditionCriteria.Between;
        qtyCondition.value2 = 7;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.qty = 9;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        dataItem.qty = 9;
        qtyCondition.criteria = ConditionCriteria.IsAssigned;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

    });

    it('should match date', () => {
        let modifiedOnCondition: ConditionInfo;
        const dateNowNumber = Date.now();

        modifiedOnCondition = {fieldName: "modifiedOn", fieldDisplayName: "Modified On", dataType: DataType.Date, criteria: ConditionCriteria.EqualTo, value: dateNowNumber, value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: false, setOfValues: []};

        const conditionInfos: ConditionInfo[] = [ modifiedOnCondition ];

        expect(conditionInfos.length).toBeTruthy();

        const dataItem = {name: "hello", qty: 5, isDeleted: false, modifiedOn: dateNowNumber};

        let match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.NotEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.LessThan;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.GreaterThan;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.Between;
        modifiedOnCondition.value2 = dateNowNumber;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        // now test with date as a Date
        const dateNowDate = new Date();
        const dataItem2 = {name: "hello", qty: 5, isDeleted: false, modifiedOn: dateNowDate};

        modifiedOnCondition.value = dateNowDate;
        modifiedOnCondition.criteria = ConditionCriteria.EqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.NotEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.LessThan;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.GreaterThan;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.Between;
        modifiedOnCondition.value2 = dateNowDate;
        match = ConditionUtils.recordMatchesConditions(dataItem2, conditionInfos);
        expect(match).toBeTruthy();

        // now test with date as a string
        const dateNowString = new Date().toISOString();
        const dataItem3 = {name: "hello", qty: 5, isDeleted: false, modifiedOn: dateNowString};

        modifiedOnCondition.value = dateNowString;
        modifiedOnCondition.criteria = ConditionCriteria.EqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.NotEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.LessThan;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.GreaterThan;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeFalsy();

        modifiedOnCondition.criteria = ConditionCriteria.LessThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeTruthy();

        modifiedOnCondition.criteria = ConditionCriteria.Between;
        modifiedOnCondition.value2 = dateNowString;
        match = ConditionUtils.recordMatchesConditions(dataItem3, conditionInfos);
        expect(match).toBeTruthy();


    });

    it('should match boolean', () => {
        const dataItem = {tag: "hello", qty: 5, isDeleted: undefined};
        const conditionInfos: ConditionInfo[] = [ isDeletedCondition ];

        dataItem.isDeleted = false;
        isDeletedCondition.criteria = ConditionCriteria.NotEqualTo;
        let match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        dataItem.isDeleted = "false";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        dataItem.isDeleted = "0";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        dataItem.isDeleted = "true";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.isDeleted = false;
        isDeletedCondition.value = "false";
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.EqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.isDeleted = 0;
        isDeletedCondition.value = 0;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.EqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.isDeleted = undefined;
        isDeletedCondition.value = undefined;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.EqualTo;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.isDeleted = undefined;
        isDeletedCondition.value = undefined;
        isDeletedCondition.not = false;
        isDeletedCondition.criteria = ConditionCriteria.IsAssigned;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

    });


    it('should match set of Values', () => {
        let setOfValuesNameCondition: ConditionInfo;

        setOfValuesNameCondition = {fieldName: "tag", fieldDisplayName: "Tag", dataType: DataType.String, criteria: ConditionCriteria.InSetOfValues, value: undefined, value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: false, setOfValues: ["hello", "goodbye"]};

        const conditionInfos: ConditionInfo[] = [ setOfValuesNameCondition ];

        expect(conditionInfos.length).toBeTruthy();

        const dataItem = {tag: "hello", qty: 5, isDeleted: false};

        let match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.tag = "help";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();
    });

    it('should match or and undefined value etc', () => {

        qtyCondition.booleanOr = true;
        const conditionInfos: ConditionInfo[] = [ nameCondition, qtyCondition ];

        let dataItem = {name: "hello", qty: 5, isDeleted: false};

        let match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.name = "help";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.qty = 6;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeFalsy();

        dataItem.name = "hello";
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.qty = 5;
        dataItem.name = undefined;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        dataItem.qty = 6;
        dataItem.name = undefined;
        nameCondition.value = undefined;
        match = ConditionUtils.recordMatchesConditions(dataItem, conditionInfos);
        expect(match).toBeTruthy();

        const dataItemObj = {ref: {name: "hello", qty: 5, isDeleted: false}};
        const objectCondition = {fieldName: "ref", fieldDisplayName: "ref", dataType: DataType.Object, criteria: ConditionCriteria.IsAssigned, value: undefined, value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: false, setOfValues: []};

        match = ConditionUtils.recordMatchesConditions(dataItemObj, [objectCondition]);
        expect(match).toBeTruthy();

        dataItem = {name: "hello", qty: 5, isDeleted: false};
        const badDataTypeCondition = {fieldName: "name", fieldDisplayName: "name", dataType: -1, criteria: ConditionCriteria.EqualTo, value: "", value2: undefined, compareToOtherFieldName: undefined, matchCase: false, booleanOr: false, not: false, setOfValues: []};

        match = ConditionUtils.recordMatchesConditions(dataItem, [badDataTypeCondition]);
        expect(match).toBeFalsy();

    });
    });

});
