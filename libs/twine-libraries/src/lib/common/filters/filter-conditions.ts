export enum FilterConditionTypes {
    None,
    // These 2 are for nullables
    IsEmpty,
    NotEmpty,
    // Text types
    Contain,
    NotContain,
    StartWith,
    EndWith,
    IsExact,
    // Date types
    DateIs,
    DateIsBefore,
    DateIsAfter,
    // Number types
    Greater,
    GreaterEqual,
    Less,
    LessEqual,
    Equal,
    NotEqual,
    // input1 < input2
    IsBetween,
    NotBetween
}

// Text type may apply to enums like Cost Category
export enum ConditionDateTypes
{
    All, Text, Date, Number
}

export class ConditionInfo {
    constructor(public text: string, public dataType: ConditionDateTypes = ConditionDateTypes.Text, public factory: () => any){}
}

export abstract class FilterCondition {
    input1: any;
    input2: any;

    protected constructor(public type: FilterConditionTypes, public requireInput1: boolean = false, public requireInput2: boolean = false){}
    abstract eval(value: any): boolean;
}

export class NoneCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.None); }
    eval(value: any): boolean { return true; }
}

// Text conditions
export class EmptyCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.IsEmpty); }
    eval(value: any): boolean { return !value; }
}

export class NotEmptyCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotEmpty); }
    eval(value: any): boolean { return !!value; }
}

// Case insensitive for these
export class ContainCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Contain, true); }
    eval(value: string): boolean { return !!value && value.toLocaleLowerCase().indexOf(this.input1.toLocaleLowerCase()) != -1; }
}

export class NotContainCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotContain, true); }
    eval(value: string): boolean { return !(!!value && value.toLocaleLowerCase().indexOf(this.input1.toLocaleLowerCase()) == -1); }
}

export class StartWithCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.StartWith, true); }
    eval(value: string): boolean { return !!value && value.toLocaleLowerCase().startsWith(this.input1.toLocaleLowerCase()); }
}

export class EndWithCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.EndWith, true); }
    eval(value: string): boolean { return !!value && value.toLocaleLowerCase().endsWith(this.input1.toLocaleLowerCase()); }
}

// But not for this
export class IsExactCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.IsExact, true); }
    eval(value: string): boolean { return !!value && value === this.input1; }
}

// Date conditions
export class DateIsCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.DateIs, true); }
    // For equal, see https://stackoverflow.com/questions/492994/compare-two-dates-with-javascript
    eval(value: Date): boolean { return +value === +this.input1; }
}

export class DateIsBeforeCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.DateIsBefore, true); }
    eval(value: Date): boolean { return value < this.input1; }
}

export class DateIsAfterCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.DateIsAfter, true); }
    eval(value: Date): boolean { return value > this.input1; }
}

// Number conditions
export class GreaterCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Greater, true); }
    eval(value: number): boolean { return value > this.input1; }
}

export class GreaterEqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.GreaterEqual, true); }
    eval(value: number): boolean { return value >= this.input1; }
}

export class LessCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Less, true); }
    eval(value: number): boolean { return value < this.input1; }
}

export class LessEqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.LessEqual, true); }
    eval(value: number): boolean { return value <= this.input1; }
}

export class EqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Equal, true); }
    eval(value: number): boolean { return value === this.input1; }
}

export class NotEqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotEqual, true); }
    eval(value: number): boolean { return value !== this.input1; }
}

export class IsBetweenCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.IsBetween, true, true); }
    eval(value: number): boolean { return value >= this.input1 && value <= this.input2; }
}

export class NotBetweenCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotBetween, true, true); }
    eval(value: number): boolean { return value < this.input1 || value > this.input2; }
}

// Keys must FilterConditionTypes. Texts are defined in filter-component.html
export const filterConditionInfos: {[key: string]: ConditionInfo} = {
    "None": new ConditionInfo("None", ConditionDateTypes.All, ()=> new NoneCondition()),
    "IsEmpty": new ConditionInfo("Is empty", ConditionDateTypes.All, ()=> new EmptyCondition()),
    "NotEmpty": new ConditionInfo("Is not empty", ConditionDateTypes.All, ()=> new NotEmptyCondition()),
    "Contain": new ConditionInfo("Text contains", ConditionDateTypes.Text, ()=> new ContainCondition()),
    "NotContain": new ConditionInfo("Text does not contain", ConditionDateTypes.Text, ()=> new NotContainCondition()),
    "StartWith": new ConditionInfo("Text starts with", ConditionDateTypes.Text, ()=> new StartWithCondition()),
    "EndWith": new ConditionInfo("Text ends with", ConditionDateTypes.Text, ()=> new EndWithCondition()),
    "IsExact": new ConditionInfo("Text is exactly", ConditionDateTypes.Text, ()=> new IsExactCondition()),
    "DateIs": new ConditionInfo("Date is", ConditionDateTypes.Date, ()=> new DateIsCondition()),
    "DateIsBefore": new ConditionInfo("Date is before", ConditionDateTypes.Date, ()=> new DateIsBeforeCondition()),
    "DateIsAfter": new ConditionInfo("Date is after", ConditionDateTypes.Date, ()=> new DateIsAfterCondition()),
    "Greater": new ConditionInfo("Greater than", ConditionDateTypes.Number, ()=> new GreaterCondition()),
    "GreaterEqual": new ConditionInfo("Greater than or equal to", ConditionDateTypes.Number, ()=> new GreaterEqualCondition()),
    "Less": new ConditionInfo("Less than", ConditionDateTypes.Number, ()=> new LessCondition()),
    "LessEqual": new ConditionInfo("Less than or equal to", ConditionDateTypes.Number, ()=> new LessEqualCondition()),
    "Equal": new ConditionInfo("Is equal to", ConditionDateTypes.Number, ()=> new EqualCondition()),
    "NotEqual": new ConditionInfo("Is not equal to", ConditionDateTypes.Number, ()=> new NotEqualCondition()),
    "IsBetween": new ConditionInfo("Is between", ConditionDateTypes.Number, ()=> new IsBetweenCondition()),
    "NotBetween": new ConditionInfo("Is not between", ConditionDateTypes.Number, ()=> new NotBetweenCondition())
};