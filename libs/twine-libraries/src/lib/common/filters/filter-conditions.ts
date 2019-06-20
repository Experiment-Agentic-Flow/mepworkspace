export enum FilterConditionTypes {
    None,
    // Text types
    IsEmpty,
    // Date types
    DateIs,
    // Number types
    Greater,
    // input1 < input2
    IsBetween
}

// TODO: LOC in a comp
export const filterConditionTexts: {[key: string]:string} = {
    "None": "None",
    "IsEmpty": "Is empty",
    "DateIs": "Date is",
    "Greater": "Greater than",
    "IsBetween": "Is between",
}

export abstract class FilterCondition {
    requireInput1 = false;
    requireInput2 = false;
    input1: any;
    input2: any;

    protected constructor(public type: FilterConditionTypes, public text: string){}

    abstract eval(value: any): boolean;
}

export class NoneCondition extends FilterCondition{
    constructor(){
        super(FilterConditionTypes.None, filterConditionTexts["None"]);
    }

    eval(value: any): boolean { return true; }
}

// Text conditions
export class EmptyCondition extends FilterCondition{
    constructor(){
        super(FilterConditionTypes.IsEmpty, filterConditionTexts["IsEmpty"]);
    }

    eval(value: string): boolean { return !value || value === ""; }
}

// Date conditions
export class DateIsCondition extends FilterCondition{
    constructor(){
        super(FilterConditionTypes.DateIs, filterConditionTexts["DateIs"]);
        this.requireInput1 = true;
    }

    // For equal, see https://stackoverflow.com/questions/492994/compare-two-dates-with-javascript
    eval(value: Date): boolean { return +value === +this.input1; }
}

// Number conditions
export class GreaterCondition extends FilterCondition{
    constructor(){
        super(FilterConditionTypes.Greater, "Greater than");
        this.requireInput1 = true;
    }

    eval(value: number): boolean { return value > this.input1; }
}

export class IsBetweenCondition extends FilterCondition{
    constructor(){
        super(FilterConditionTypes.IsBetween, filterConditionTexts["IsBetween"]);
        this.requireInput1 = true;
        this.requireInput2 = true;
    }

    eval(value: number): boolean { return value >= this.input1 && value <= this.input2; }
}