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
  Greater, // TODO: Use standard names like GreaterThan?
  GreaterEqual,
  Less,
  LessEqual,
  Equal,
  NotEqual,
  // input1 < input2
  Between,
  NotBetween,
  IsTrue,
  IsFalse,
}

// Text type may apply to enums like Cost Category
// TODO: Anyway to use wijmo's DataType?
// export enum ConditionDateTypes
// {
//     All, Text, Date, Number, Boolean
// }

export abstract class FilterCondition {
  input1: any;
  input2: any;

  protected constructor(
    public type: FilterConditionTypes,
    public requireInput1: boolean = false,
    public requireInput2: boolean = false
  ) {}
  abstract eval(value: any): boolean;
  get hasInputs() {
    return false;
  }
}
