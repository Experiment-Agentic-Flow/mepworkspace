import { FieldPath } from "./fieldpath";
import { ConditionInfo } from "./conditioninfo";
import { ConditionCriteria } from "./conditioninfo";
import { DataType } from "./datatype";
import { FieldUtils } from "./field-utils";

export class ConditionUtils {

    // this is just handy to have for processing setOfValues conditions,
    // which always have the same properties execpt a fieldName and dataType
    private static _conditionSetOfValues: ConditionInfo = {
        dataType: DataType.String,
        criteria: ConditionCriteria.EqualTo,
        booleanOr: true,
        matchCase: true,
        not: false,
        fieldName: "",
        fieldDisplayName: "",
        compareToOtherFieldName: "",
        setOfValues: undefined,
        value: undefined,
        value2: undefined
    };

    public static recordMatchesCondition(dataItem: object, condition: ConditionInfo, getFieldValue?: (dataItem: object, fieldName: string) => any): boolean {
        // TODO: complete this
        // TODO: FIX! Had to rewrite a lot of this to pass null checks correctly.  Please double check I did it correctly.
        let match = true;
        if (condition.criteria !== ConditionCriteria.None) {
            const value = getFieldValue ? getFieldValue(dataItem, condition.fieldName) : FieldPath.getValueFromPropertyPath(dataItem, condition.fieldName)

            //console.log(`i=${i}: booleanOr=${condition.booleanOr}, fieldName=${condition.fieldName}, typeofValue=${typeofValue}`)

            switch (condition.dataType) {
                case DataType.String:
                match = ConditionUtils.matchString(condition.criteria, value, condition.value, condition.value2, condition.matchCase);
                    //console.log(`matchString: ${match}, ${condition.criteria}, ${valueAsString}, ${compareToAsString}`)
                    break;
                case DataType.Number:
                    match = ConditionUtils.matchNumber(condition.criteria, value, condition.value, condition.value2);
                    break;
                case DataType.Boolean:
                    match = ConditionUtils.matchBoolean(condition.criteria, value, condition.value);
                    break;
                case DataType.Object: {
                    if (condition.criteria === ConditionCriteria.IsAssigned)
                        match = (value !== undefined && value !== null);
                    break;
                }
                case DataType.Date: {
                    match = ConditionUtils.matchDate(condition.criteria, value, condition.value, condition.value2);
                    break;
                }
                default:
                    // I just made it a failed match if that happens.
                    return false;
            }
            if (condition.not) {
                match = !match;
            }
        }
        return match;
    }

    public static recordMatchesConditions(dataItem: object, conditions: ConditionInfo[]): boolean {

        const allBooleanOrs: boolean[] = [];
        let anyBooleanOr = false;

        allBooleanOrs.push(false); // since we change let ix = 0 to ix = 1 below
        // MEPTW-2962: Changed to 1 from 0 per Dan
        for (let ix = 1; ix < conditions.length; ix++) {
            const condition = conditions[ix];
            allBooleanOrs.push(condition.booleanOr);
            if (condition.booleanOr)
                anyBooleanOr = true;
        }

        let match = true;

        for (let ix = 0; ix < conditions.length; ix++) {
            const condition = conditions[ix];
            // MEPTW-2839 item 4: Use setOfValues only for None/InSetOfValues
            const setOfValues = 
                condition.criteria === ConditionCriteria.InSetOfValues || 
                (condition.criteria === ConditionCriteria.None && condition.setOfValues.length > 0);

            // condition.setOfValues is empty, but UI has 2 boxes checked
            if ( ! setOfValues)
                match = ConditionUtils.recordMatchesCondition(dataItem, condition);
            else {
                // we keep a condition handy to be used by the set of values
                ConditionUtils._conditionSetOfValues.fieldName = condition.fieldName;
                ConditionUtils._conditionSetOfValues.fieldDisplayName = condition.fieldDisplayName;
                ConditionUtils._conditionSetOfValues.dataType = condition.dataType;

                for (let ixcs = 0; ixcs < condition.setOfValues.length; ++ixcs) {
                    ConditionUtils._conditionSetOfValues.value = condition.setOfValues[ixcs];
                    match = ConditionUtils.recordMatchesCondition(dataItem, ConditionUtils._conditionSetOfValues);
                    if (match === true)
                        break;
                }
            }

            // I brought this logic over from WinEst since it is known to work
            // for treating AND like * and OR like + in precedence
            if (match) {
                // if the next item is an OR, we are done!
                if (ix + 1 < conditions.length && allBooleanOrs[ix+1])
                    break;
            } else {
                if (anyBooleanOr) {
                    let doContinue = false;

                    while (ix + 1 < conditions.length) {
                        if (allBooleanOrs[ix+1]) {
                            doContinue = true;
                            break;
                        }
                        ++ix;
                    }
                    if (doContinue)
                        continue;
                }
                break;
            }
        }
        return match;
    }

    private static toLowerCase(value: string) {
        if ( ! value)
            return "";

        const locale = FieldUtils.comparisonLocale;
        if (locale === "en" || locale.startsWith("en-"))
            value = value.toLowerCase();
        else
            value = value.toLocaleLowerCase(locale);

        return value;
    }

    /**
     * Determines whether two string values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private static matchString(criteria: ConditionCriteria, value: string, compareTo: string, compareTo2: string, matchCase: boolean = false): boolean {
        const matchEmptyString = true; // if compareTo is the empty string, then consider that a match to begisWith, endsWith, and contains

        if (value === undefined)
            value = "";
        else
            value = value.toString();

        if (compareTo === undefined)
            compareTo = "";
        else
            compareTo = compareTo.toString();

        if (compareTo2 === undefined)
            compareTo2 = "";
        else
            compareTo2 = compareTo2.toString();

        if (!matchCase) {
            value = this.toLowerCase(value);
            compareTo = this.toLowerCase(compareTo);
            compareTo2 = this.toLowerCase(compareTo2);
        }


        //if (compareTo2 == undefined)
        //   compareTo2 = "";
        switch (criteria) {
            case ConditionCriteria.Contains:
                return compareTo ? value.indexOf(compareTo) !== -1 : matchEmptyString;
            case ConditionCriteria.BeginsWith:
                return compareTo ? value.startsWith(compareTo) : matchEmptyString;
            case ConditionCriteria.EndsWith:
                return compareTo ? value.endsWith(compareTo) : matchEmptyString;
            case ConditionCriteria.EqualTo:
                return value === compareTo;
            case ConditionCriteria.NotEqualTo:
                return value !== compareTo;
            case ConditionCriteria.IsAssigned:
                return value !== "";
        }

        const cmp = FieldUtils.compareStrings(value, compareTo);
        switch (criteria) {
            case ConditionCriteria.LessThan:
                return cmp < 0;
            case ConditionCriteria.LessThanOrEqualTo:
                return cmp <= 0;
            case ConditionCriteria.GreaterThan:
                return cmp > 0;
            case ConditionCriteria.GreaterThanOrEqualTo:
                return cmp >= 0;
            case ConditionCriteria.Between: {
                if (compareTo <= compareTo2) {

                    if (cmp >= 0)
                        {
                        const cmp2 = FieldUtils.compareStrings(value, compareTo2);

                        if (cmp2 <= 0)
                            return true;
                        }
                    }
                }
                break;
            }

        return false;
    }

    /**
     * Determines whether two number values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private static matchNumber(criteria: ConditionCriteria, value: number, compareTo: number, compareTo2: number): boolean {

        if (value === undefined || (typeof value) !== "number")
            value = 0;

        if (compareTo === undefined || (typeof compareTo) !== "number")
            compareTo = 0;

        if (compareTo2 === undefined || (typeof compareTo2) !== "number")
            compareTo2 = 0;

        switch (criteria) {
            /*case ConditionCriteria.Contains:
            case ConditionCriteria.BeginsWith:
            case ConditionCriteria.EndsWith:
                // None of these apply to numbers.
                return false;*/
            case ConditionCriteria.LessThan:
                return value < compareTo;
            case ConditionCriteria.LessThanOrEqualTo:
                return value <= compareTo;
            case ConditionCriteria.GreaterThan:
                return value > compareTo;
            case ConditionCriteria.GreaterThanOrEqualTo:
                return value >= compareTo;
            case ConditionCriteria.EqualTo:
                return value === compareTo;
            case ConditionCriteria.NotEqualTo:
                return value !== compareTo;
            case ConditionCriteria.IsAssigned:
                return value !== 0;
            case ConditionCriteria.Between:
                return value >= compareTo && value <= compareTo2;
        }

        return false;
    }

    /**
     * Determines whether two Date values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private static matchDate(criteria: ConditionCriteria, value: Date, compareTo: Date, compareTo2: Date): boolean {

        let valueAsNumber = 0;
        let compareToAsNumber = 0;
        let compareTo2AsNumber = 0;

        if (value !== undefined) {
            if (value instanceof Date) {
                valueAsNumber = value.getTime();
            } else {
                const typeOf = typeof value;
                if (typeOf === "string") {
                    valueAsNumber = Date.parse(value);
                } else if (typeOf === "number") {
                    valueAsNumber = value;
                }
            }
        }

        if (compareTo !== undefined) {
            if (compareTo instanceof Date) {
                compareToAsNumber = compareTo.getTime();
            } else {
                const typeOf = typeof compareTo;
                if (typeOf === "string") {
                    compareToAsNumber = Date.parse(compareTo);
                } else if (typeOf === "number") {
                    compareToAsNumber = compareTo;
                }
            }
        }

        if (compareTo2 !== undefined) {
            if (compareTo2 instanceof Date) {
                compareTo2AsNumber = compareTo2.getTime();
            } else {
                const typeOf = typeof compareTo2;
                if (typeOf === "string") {
                    compareTo2AsNumber = Date.parse(compareTo2);
                } else if (typeOf === "number") {
                    compareTo2AsNumber = compareTo2;
                }
            }
        }

        return ConditionUtils.matchNumber(criteria, valueAsNumber, compareToAsNumber, compareTo2AsNumber);
    }

    /**
     * Determines whether two number values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private static matchBoolean(criteria: ConditionCriteria, value: boolean, compareTo: boolean): boolean {

        if (value === undefined)
            value = false;
        else if (value !== true && value !== false) {
            // deal with buggy input data
            switch (typeof value) {
                case "string": {
                    const asString = value as string;
                    value = asString.toLowerCase() === 'true';
                    break;
                }
                case "number": {
                    const asNumber = value as number;
                    value = asNumber !== 0;
                    break;
                }
            }
        }

        if (compareTo === undefined)
            compareTo = false;
        else if (compareTo !== true && compareTo !== false) {
               // deal with buggy input data
            switch (typeof compareTo) {
                case "string": {
                    const asString = compareTo as string;
                    compareTo = asString.toLowerCase() === 'true';
                    break;
                }
                case "number": {
                    const asNumber = compareTo as number;
                    compareTo = asNumber !== 0;
                    break;
                }
            }
        }


        switch (criteria) {
            case ConditionCriteria.EqualTo:
                return value === compareTo;
            case ConditionCriteria.NotEqualTo:
                return value !== compareTo;
            case ConditionCriteria.IsAssigned:
                return value !== false;
        }

        return false;
    }
}

