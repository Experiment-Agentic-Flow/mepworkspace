import { ConditionCriteria, ConditionInfo, DataType, ValueToText } from '@hcworkspace/ecui/utils-common-model';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

// something like a WinEst condition member
// TODO: implement this class
export class ViewConditionInfo implements ConditionInfo {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  criteria: ConditionCriteria;
  matchCase: boolean; // for string data
  // These 2 values may be estimate specific and may result in empty filtering result when switching estimates
  // TODO: Make them typed? For now, users will have to learn quickly from their mistake
  value: any;
  value2: any;
  compareToOtherFieldName: string;
  booleanOr: boolean;
  not: boolean;

  hidden: boolean; // this is a condition that is not visible to the user in the UI
  readOnly: boolean; // this is a condition that the user cannot change or remove

  recTypeId: string;

  // As discussed on 2020/10/15, data sources for filter by values are system WBSes, system units table, and estimate's
  // For the first two, their data, possibly pairs of ID/unit or ID/Code/Name, need saving in the view, provided maxing out stack during clone
  // but the other is saved since it's estimate-specific
  // What it may have:
  // Estimate: {...ViewRec (EI), checked}
  // Unit: {id, unit, checked}; can't just store unit IDs since matchValue is on unit
  // WBS: {id, code/name, checked} from WBSes of given WBS type such as UniFormat_3
  setOfValues: (string | number | boolean | Date)[] = [];
  //setOfValuesSourceType: SetOfValuesSourceTypes = SetOfValuesSourceTypes.Estimate;

  // better to not have this
  //viewInfo: ViewInfo; // wire this up when condition is added to a viewInfo

  constructor(
    recTypeId: string,
    fieldName: string,
    fieldDisplayName: string,
    dataType: DataType,
    criteria: ConditionCriteria = ConditionCriteria.IsAssigned,
    value?: any,
    value2?: any
  ) {
    this.recTypeId = recTypeId;
    this.fieldName = fieldName;
    this.fieldDisplayName = fieldDisplayName;
    this.criteria = criteria;
    this.value = value;
    this.value2 = value2;
    this.matchCase = false;
    this.compareToOtherFieldName = '';
    this.booleanOr = true;
    this.not = false;
    this.dataType = dataType;
  }
  /* TODO: Uncomment if needed
    toDto(): object
    {
        const dto: any = {};
        dto.fieldName = this.fieldName;
        dto.fieldDisplayName = this.fieldDisplayName;
        dto.dataType = this.dataType;
        dto.criteria = this.criteria;
        dto.value = this.value;
        dto.matchCase = this.matchCase;
        dto.compareToOtherFieldName = this.compareToOtherFieldName;
        dto.booleanOr = this.booleanOr;
        dto.not = this.not;
        // TODO: more

        return dto;
    }

    fromDto(dto: any)
    {
        this.fieldName = dto.fieldName || "";
        this.fieldDisplayName = dto.fieldDisplayName || "";
        this.dataType = dto.dataType || DataType.String;
        this.criteria = dto.criteria || ConditionCriteria.IsAssigned;
        this.value = dto.value;
        this.matchCase = dto.matchCase|| false;
        this.compareToOtherFieldName = dto.compareToOtherFieldName || "";
        this.booleanOr = dto.booleanOr || false;
        this.not = dto.not || false;
        // TODO: more?
    }*/

  static conditionsMatch(cond1: ViewConditionInfo, cond2: ViewConditionInfo): boolean {
    if (cond1.fieldName !== cond2.fieldName) {
      return false;
    }

    if (cond1.fieldDisplayName !== cond2.fieldDisplayName) {
      return false;
    }

    if (cond1.dataType !== cond2.dataType) {
      return false;
    }

    if (cond1.criteria !== cond2.criteria) {
      return false;
    }

    if (cond1.value !== cond2.value || cond1.value2 !== cond2.value2) {
      return false;
    }

    if (cond1.matchCase !== cond2.matchCase) {
      return false;
    }

    if (cond1.compareToOtherFieldName !== cond2.compareToOtherFieldName) {
      return false;
    }

    if (cond1.booleanOr !== cond2.booleanOr) {
      return false;
    }

    if (cond1.not !== cond2.not) {
      return false;
    }

    if (cond1.criteria === ConditionCriteria.InSetOfValues) {
      if (cond1.setOfValues == undefined && cond2.setOfValues == undefined) {
        return true;
      }

      if (cond1.setOfValues == undefined || cond2.setOfValues == undefined) {
        return false;
      }

      if (cond1.setOfValues.length !== cond2.setOfValues.length) {
        return false;
      }

      for (let index = 0; index < cond1.setOfValues.length; ++index) {
        if (cond2.setOfValues.indexOf(cond1.setOfValues[index]) === -1) {
          return false;
        }
      }
    }

    return true;
  }

  // Called by ECH only
  toString(isFirstCond: boolean, translation: { translate: (key: string) => string }): string {
    let valueTextMap: ValueToText[] = [
      { value: ConditionCriteria.GreaterThan, text: 'FTT_Greater' },
      { value: ConditionCriteria.LessThan, text: 'FTT_Less' },
      { value: ConditionCriteria.GreaterThanOrEqualTo, text: 'FTT_GreaterEqual' },
      { value: ConditionCriteria.LessThanOrEqualTo, text: 'FTT_LessEqual' },
      { value: ConditionCriteria.EqualTo, text: 'FTT_Equal' },
      { value: ConditionCriteria.NotEqualTo, text: 'FTT_NotEqual' },
      { value: ConditionCriteria.Contains, text: 'FTT_Contain' },
      { value: ConditionCriteria.BeginsWith, text: 'FTT_StartWith' },
      { value: ConditionCriteria.EndsWith, text: 'FTT_EndWith' },
      { value: ConditionCriteria.Between, text: 'FTT_Between' },
      { value: ConditionCriteria.None, text: 'FTT_None' },
    ];
    let key = '';
    let text = isFirstCond ? '' : this.booleanOr ? ' OR ' : ' AND ';

    if (this.criteria == ConditionCriteria.Contains && this.not) {
      key = 'FTT_NotContain';
    } else if (this.criteria == ConditionCriteria.Between && this.not) {
      key = 'FTT_NotBetween';
    } else if (this.criteria == ConditionCriteria.IsAssigned && !this.not) {
      key = 'FTT_NotEmpty';
    } else if (this.criteria == ConditionCriteria.IsAssigned && this.not) {
      key = 'FTT_Empty';
    } else if (this.criteria == ConditionCriteria.EqualTo && this.value === false) {
      key = 'FTT_IsFalse';
    } else if (this.criteria == ConditionCriteria.EqualTo && this.value === true) {
      key = 'FTT_IsTrue';
    } else {
      key = ValueToText.lookupValueText(valueTextMap, this.criteria);
    }

    if (key && translation) {
      // format could be: "[[fieldName]] is between [[value]] and [[value2]]"
      let format = translation.translate('filterToText.' + key);
      // Have to set format for Number and fix string Date
      const formatString =
        this.dataType === DataType.Number ? 'V8:S+:Z+' : this.dataType === DataType.Date ? 'D3:T2' : '';
      if (this.dataType === DataType.Date && typeof this.value === 'string') {
        this.value = new Date(this.value);
      }
      let value = FormatParse.getFormattedValueText(this.value, formatString);

      if (this.criteria == ConditionCriteria.None) {
        value = '';
        if (this.setOfValues.length > 0) {
          for (let i = 0; i < this.setOfValues.length; i++) {
            if (i > 0) {
              value += ', ';
            }
            value += this.setOfValues[i];
          }
        } else if (translation) {
          value = translation.translate('emptyArray');
        }
      }
      text += format.replace('[[fieldName]]', this.fieldDisplayName);
      text = text.replace('[[value]]', this.dataType == DataType.String ? '"' + value + "'" : value);
      if (this.value2 !== undefined) {
        let value2 = FormatParse.getFormattedValueText(this.value2, '');
        text = text.replace('[[value2]]', this.dataType == DataType.String ? '"' + value2 + "'" : value2);
      }
    }

    return text;
  }
  /*
    // Add ViewRec to setOfValues
    addValue(viewRec: ViewRec, checks: Array<[string, boolean]>) {
        if (this.setOfValuesSourceType !== SetOfValuesSourceTypes.Estimate) return;

        let value = this.setOfValues.find(sv => sv.id === viewRec.id);
        if (value) return;

        // Use spread operator to "extend" ViewRec w/ new prop
        value = {...viewRec, checked: true};
        this.setOfValues.push(value);

        // Restore checked from backup if found
        if (checks) {
            const check = checks.find(ch => ch[0] === value.id);
            if (check) value.checked = check[1];
        }
    }

    backupValues(checkCondValues: {[fieldName: string]:[string, boolean][]}) {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
            let checks: [string, boolean][] = [];
            this.setOfValues.forEach(sv => checks.push([sv.id, sv.checked]));
            checkCondValues[this.fieldName] = checks;
        }
    }

    removeValues(ids: string[]) {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
            ids.forEach(id => {
                const val = this.setOfValues.find(sv => sv.id === id);
                if (val) this.setOfValues.remove(val);
            });
        }
    }

    matchValue(value: any): boolean {
        switch (this.setOfValuesSourceType)
        {
            case SetOfValuesSourceTypes.Estimate:
                const vr = this.setOfValues.find(sv => sv.id === value.id);
                return vr? vr.checked : false;
            case SetOfValuesSourceTypes.Unit:
                const uvalue = FieldPath.getValueFromPropertyPath(value, this.fieldName);
                const uv = this.setOfValues.find(sv => sv.unit === uvalue);
                return uv? uv.checked : false;
            default:
                if (this.setOfValues) {
                    const wbses = value.wbsItems.getAll();
                    for (let sv of this.setOfValues) {
                        const wbs = wbses.find((wi: any) => wi.id === sv.id);
                        if (wbs && !sv.checked) return false;
                    }
                }
                return true;
        }
    }

    resetValues(emptyArray: boolean) {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate)
            this.setOfValues = emptyArray? [] : undefined;
    }
*/
  /*
    checkAndFixSetOfValuesSourceType(): boolean {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate && this.fieldName) {
            if (this.fieldName.startsWith(ViewConditionInfo.wbsItemsByCode)) {
                this.setOfValuesSourceType = SetOfValuesSourceTypes.Wbs;
                return true;
            } else if (this.fieldName.toLocaleLowerCase().indexOf("unit") !== -1) {
                this.setOfValuesSourceType = SetOfValuesSourceTypes.Unit;
                return true;
            }
        }
        return false;
    }
*/
  //static readonly wbsItemsByCode = "wbsItemsByCode";
}
