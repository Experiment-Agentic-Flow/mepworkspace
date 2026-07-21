import { DataTypeMask } from '@hcworkspace/ecui/utils-common-model';
import { FilterConditionTypes } from './filter-condition';
import { FilterConditionInfo } from './filter-condition-info';
import { NoneCondition } from './none-condition';
import { EmptyCondition } from './empty-condition';
import { NotEmptyCondition } from './not-empty-condition';
import { ContainCondition } from './contain-condition';
import { NotContainCondition } from './not-contain-condition';
import { StartWithCondition } from './start-with-condition';
import { EndWithCondition } from './end-with-condition';
import { GreaterCondition } from './greater-condition';
import { GreaterEqualCondition } from './greater-equal-condition';
import { LessCondition } from './less-condition';
import { LessEqualCondition } from './less-equal-condition';
import { EqualCondition } from './equal-condition';
import { NotEqualCondition } from './not-equal-condition';
import { BetweenCondition } from './between-condition';
import { NotBetweenCondition } from './not-between-condition';
import { IsTrueCondition } from './is-true-condition';
import { IsFalseCondition } from './is-false-condition';

// putting filterConditionInfos into a utility class as a static, rather than leaving it floating free.  Plan to add other things to this utility class.
export class FilterConditionTypeUtils {
  // Keys MUST match FilterConditionTypes. Texts are defined in filter-component.html
  // Can't use FilterConditionTypes as key!
  public static filterConditionInfos: { [key: string]: FilterConditionInfo } = {
    None: new FilterConditionInfo('None', DataTypeMask.AllButBoolean, () => new NoneCondition()),
    //"None": new ConditionInfo("None", DataTypeMask.AllButBoolean, ()=> new NoneCondition()),
    Empty: new FilterConditionInfo('Is empty', DataTypeMask.AllButBoolean, () => new EmptyCondition()),
    NotEmpty: new FilterConditionInfo('Is not empty', DataTypeMask.AllButBoolean, () => new NotEmptyCondition()),
    Contain: new FilterConditionInfo('Text contains', DataTypeMask.String, () => new ContainCondition()),
    NotContain: new FilterConditionInfo('Text does not contain', DataTypeMask.String, () => new NotContainCondition()),
    StartWith: new FilterConditionInfo('Text starts with', DataTypeMask.String, () => new StartWithCondition()),
    EndWith: new FilterConditionInfo('Text ends with', DataTypeMask.String, () => new EndWithCondition()),
    // Commented them out to avoid confusion for change history; plus they have their equivalents
    /*Exact: new FilterConditionInfo("Text is exactly", DataTypeMask.String, ()=> new ExactCondition()),
        DateIs: new FilterConditionInfo("Date is", DataTypeMask.Date, ()=> new DateIsCondition()),
        DateBefore: new FilterConditionInfo("Date is before", DataTypeMask.Date, ()=> new DateBeforeCondition()),
        DateAfter: new FilterConditionInfo("Date is after", DataTypeMask.Date, ()=> new DateAfterCondition()),*/
    Greater: new FilterConditionInfo('Greater than', DataTypeMask.AllButBoolean, () => new GreaterCondition()),
    GreaterEqual: new FilterConditionInfo(
      'Greater than or equal to',
      DataTypeMask.AllButBoolean,
      () => new GreaterEqualCondition()
    ),
    Less: new FilterConditionInfo('Less than', DataTypeMask.AllButBoolean, () => new LessCondition()),
    LessEqual: new FilterConditionInfo(
      'Less than or equal to',
      DataTypeMask.AllButBoolean,
      () => new LessEqualCondition()
    ),
    Equal: new FilterConditionInfo('Is equal to', DataTypeMask.AllButBoolean, () => new EqualCondition()),
    NotEqual: new FilterConditionInfo('Is not equal to', DataTypeMask.AllButBoolean, () => new NotEqualCondition()),
    Between: new FilterConditionInfo('Is between', DataTypeMask.AllButBoolean, () => new BetweenCondition()),
    NotBetween: new FilterConditionInfo('Is not between', DataTypeMask.AllButBoolean, () => new NotBetweenCondition()),
    IsTrue: new FilterConditionInfo('Is true', DataTypeMask.Boolean, () => new IsTrueCondition()),
    IsFalse: new FilterConditionInfo('Is false', DataTypeMask.Boolean, () => new IsFalseCondition()),
  };

  static getTypeAsString(type: FilterConditionTypes): string {
    return FilterConditionTypes[type];
  }
}
