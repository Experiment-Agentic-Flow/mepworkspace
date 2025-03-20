// tslint:disable-next-line: nx-enforce-module-boundaries

import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataTypeMask } from "@hcworkspace/ecui/utils-common-model";

export enum FilterConditionTypes {
    None,
    // These 2 are for nullables
    Empty,
    NotEmpty,
    // Text types
    Contain,
    NotContain,
    StartWith,
    EndWith,
    //Exact,  // TODO: Can this be Equal? If yes, Equal may need Exact/Equal text?
    // Date types
    // TODO: Can these be Equal, Less, Greater?
    //DateIs,
    //DateBefore,
    //DateAfter,
    // Number types
    Greater,    // TODO: Use standard names like GreaterThan?
    GreaterEqual,
    Less,
    LessEqual,
    Equal,
    NotEqual,
    // input1 < input2
    Between,
    NotBetween,
    IsTrue,
    IsFalse
}

// Text type may apply to enums like Cost Category
// TODO: Anyway to use wijmo's DataType?
// export enum ConditionDateTypes
// {
//     All, Text, Date, Number, Boolean
// }

export class FilterConditionInfo {
    constructor(public text: string, public dataTypeMask: DataTypeMask, public factory: () => any) {
    }
}

export abstract class FilterCondition {
    input1: any;
    input2: any;

    protected constructor(public type: FilterConditionTypes, public requireInput1: boolean = false, public requireInput2: boolean = false){}
    abstract eval(value: any): boolean;
    get hasInputs() { return false; }
}

export class NoneCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.None); }
    eval(value: any): boolean { return true; }
}

export class EmptyCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Empty); }
    eval(value: any): boolean { return !value; }
}

export class NotEmptyCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotEmpty); }
    eval(value: any): boolean { return !!value; }
}

export class IsFalseCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.IsFalse); }
    eval(value: any): boolean { return !value; }
}

export class IsTrueCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.IsTrue); }
    eval(value: any): boolean { return !!value; }
}

// Text conditions
// Case insensitive for these
export class ContainCondition extends FilterCondition{
    constructor() { 
        super(FilterConditionTypes.Contain, true); 
        this.input1 = "";
    }
    eval(value: string): boolean { return !!value && FieldUtils.toLocaleLowerCase(value).indexOf(FieldUtils.toLocaleLowerCase(this.input1)) !== -1; }
    get hasInputs() { return this.input1 !== ""; }
}

export class NotContainCondition extends FilterCondition{
    constructor() { 
        super(FilterConditionTypes.NotContain, true); 
        this.input1 = "";
    }
    eval(value: string): boolean { return !value || (!!value && FieldUtils.toLocaleLowerCase(value).indexOf(FieldUtils.toLocaleLowerCase(this.input1)) === -1); }
    get hasInputs() { return this.input1 !== ""; }
}

export class StartWithCondition extends FilterCondition{
    constructor() { 
        super(FilterConditionTypes.StartWith, true); 
        this.input1 = "";
    }
    eval(value: string): boolean { return !!value && FieldUtils.toLocaleLowerCase(value).startsWith(FieldUtils.toLocaleLowerCase(this.input1)); }
    get hasInputs() { return this.input1 !== ""; }
}

export class EndWithCondition extends FilterCondition{
    constructor() { 
        super(FilterConditionTypes.EndWith, true); 
        this.input1 = "";
    }
    eval(value: string): boolean { return !!value && FieldUtils.toLocaleLowerCase(value).endsWith(FieldUtils.toLocaleLowerCase(this.input1)); }
    get hasInputs() { return this.input1 !== ""; }
}

// But not for this
/*export class ExactCondition extends FilterCondition{
    constructor() { 
        super(FilterConditionTypes.Exact, true); 
        this.input1 = "";
    }
    eval(value: string): boolean { return !!value && value === this.input1; }
    get hasInputs() { return this.input1 !== ""; }
}*/

// Date conditions
export class DateIsCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Equal, true); }
    // For equal, see https://stackoverflow.com/questions/492994/compare-two-dates-with-javascript
    eval(value: Date): boolean { return +value === +this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class DateBeforeCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Less, true); }
    eval(value: Date): boolean { return value < this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class DateAfterCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Greater, true); }
    eval(value: Date): boolean { return value > this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

// Number conditions
export class GreaterCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Greater, true); }
    eval(value: number): boolean { return value > this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class GreaterEqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.GreaterEqual, true); }
    eval(value: number): boolean { return value >= this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class LessCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Less, true); }
    eval(value: number): boolean { return value < this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class LessEqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.LessEqual, true); }
    eval(value: number): boolean { return value <= this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class EqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Equal, true); }
    eval(value: number|boolean): boolean { return value === this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class NotEqualCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotEqual, true); }
    eval(value: number): boolean { return value !== this.input1; }
    get hasInputs() { return this.input1 !== undefined; }
}

export class BetweenCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.Between, true, true); }
    eval(value: number): boolean { return value >= this.input1 && value <= this.input2; }
    get hasInputs() { return this.input1 !== undefined && this.input2 !== undefined; }
}

export class NotBetweenCondition extends FilterCondition{
    constructor() { super(FilterConditionTypes.NotBetween, true, true); }
    eval(value: number): boolean { return value < this.input1 || value > this.input2; }
    get hasInputs() { return this.input1 !== undefined && this.input2 !== undefined; }
}

// putting filterConditionInfos into a utility class as a static, rather than leaving it floating free.  Plan to add other things to this utility class.
export class FilterConditionTypeUtils {
    // Keys MUST match FilterConditionTypes. Texts are defined in filter-component.html
    // Can't use FilterConditionTypes as key!
    public static filterConditionInfos: { [key: string]: FilterConditionInfo } = {
        None: new FilterConditionInfo("None", DataTypeMask.AllButBoolean, ()=> new NoneCondition()),
        //"None": new ConditionInfo("None", DataTypeMask.AllButBoolean, ()=> new NoneCondition()),
        Empty: new FilterConditionInfo("Is empty", DataTypeMask.AllButBoolean, ()=> new EmptyCondition()),
        NotEmpty: new FilterConditionInfo("Is not empty", DataTypeMask.AllButBoolean, ()=> new NotEmptyCondition()),
        Contain: new FilterConditionInfo("Text contains", DataTypeMask.String, ()=> new ContainCondition()),
        NotContain: new FilterConditionInfo("Text does not contain", DataTypeMask.String, ()=> new NotContainCondition()),
        StartWith: new FilterConditionInfo("Text starts with", DataTypeMask.String, ()=> new StartWithCondition()),
        EndWith: new FilterConditionInfo("Text ends with", DataTypeMask.String, ()=> new EndWithCondition()),
        // Commented them out to avoid confusion for change history; plus they have their equivalents
        /*Exact: new FilterConditionInfo("Text is exactly", DataTypeMask.String, ()=> new ExactCondition()),
        DateIs: new FilterConditionInfo("Date is", DataTypeMask.Date, ()=> new DateIsCondition()),
        DateBefore: new FilterConditionInfo("Date is before", DataTypeMask.Date, ()=> new DateBeforeCondition()),
        DateAfter: new FilterConditionInfo("Date is after", DataTypeMask.Date, ()=> new DateAfterCondition()),*/
        Greater: new FilterConditionInfo("Greater than", DataTypeMask.AllButBoolean, ()=> new GreaterCondition()),
        GreaterEqual: new FilterConditionInfo("Greater than or equal to", DataTypeMask.AllButBoolean, ()=> new GreaterEqualCondition()),
        Less: new FilterConditionInfo("Less than", DataTypeMask.AllButBoolean, ()=> new LessCondition()),
        LessEqual: new FilterConditionInfo("Less than or equal to", DataTypeMask.AllButBoolean, ()=> new LessEqualCondition()),
        Equal: new FilterConditionInfo("Is equal to", DataTypeMask.AllButBoolean, ()=> new EqualCondition()),
        NotEqual: new FilterConditionInfo("Is not equal to", DataTypeMask.AllButBoolean, ()=> new NotEqualCondition()),
        Between: new FilterConditionInfo("Is between", DataTypeMask.AllButBoolean, ()=> new BetweenCondition()),
        NotBetween: new FilterConditionInfo("Is not between", DataTypeMask.AllButBoolean, ()=> new NotBetweenCondition()),
        IsTrue: new FilterConditionInfo("Is true", DataTypeMask.Boolean, ()=> new IsTrueCondition()),
        IsFalse: new FilterConditionInfo("Is false", DataTypeMask.Boolean, ()=> new IsFalseCondition())
    }

    static getTypeAsString(type: FilterConditionTypes): string {
        return FilterConditionTypes[type];
    }
}
