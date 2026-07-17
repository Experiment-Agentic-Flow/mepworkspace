import { FormatParse } from '../localization/formatparse';
import { Undefined } from '../field/undefined';
import { DataType, FieldInfoBase, ValueToText } from '@hcworkspace/ecui/utils-common-model';

export class HistoryFieldChange implements FieldInfoBase {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  format: string;
  valueToTextMap: ValueToText[];

  constructor(
    fieldInfo: {
      fieldName: string;
      fieldDisplayName: string;
      dataType: DataType;
      valueToTextMap: ValueToText[];
      format: string;
    },
    public fromValue: any,
    public toValue: any,
    objectHandler?: (fc: HistoryFieldChange, value: any, first?: boolean) => string
  ) {
    this.fieldName = fieldInfo.fieldName;
    this.fieldDisplayName = fieldInfo.fieldDisplayName;
    this.dataType = fieldInfo.dataType;
    this.format = fieldInfo.format;
    this.valueToTextMap = fieldInfo.valueToTextMap;
    this.objectHandler = objectHandler;
  }

  objectHandler: (fc: HistoryFieldChange, value: any, first?: boolean) => string;
  emptyArrayHandler: (fc: HistoryFieldChange) => string;

  formatToValue(): string {
    return this.formatValue(this.toValue);
  }

  formatFromValue(): string {
    return this.formatValue(this.fromValue);
  }

  formatValue(value: any): string {
    let text = '';
    const dataType = this.dataType;
    const valueToTextMap = this.valueToTextMap;
    let formatString = this.format;

    switch (dataType) {
      case DataType.String:
        text = '"' + (value ?? '') + '"';
        break;

      case DataType.Object:
        if (this.objectHandler) {
          text = this.objectHandler(this, value);
        }
        break;

      case DataType.Array:
        if (Array.isArray(value)) {
          const values: string[] = [];
          for (let i = 0; i < value.length; i++) {
            const elem = value[i];
            let elemText = elem.toString();
            if (typeof elem === 'object') {
              if (this.objectHandler) {
                elemText = this.objectHandler(this, elem, i == 0);
              }
            } else if (valueToTextMap) {
              elemText = ValueToText.lookupValueText(valueToTextMap, elem);
            }

            if (elemText) {
              values.push(elemText);
            }
          }

          if (values.length === 0 && this.emptyArrayHandler) {
            text = this.emptyArrayHandler(this);
          } else {
            text = values.join(', ');
          }
        }
        break;

      case DataType.Number:
        formatString = this.format || 'V4:S+:Z+';

        // force zero display
        if (formatString.includes(':Z-')) {
          formatString = formatString.replace(':Z-', '');
        }

        if (!formatString.includes(':Z+')) {
          formatString = formatString += ':Z+';
        }

        // force separator display
        if (formatString.includes(':S-')) {
          formatString = formatString.replace(':S-', '');
        }

        if (!formatString.includes(':S+')) {
          formatString = formatString += ':S+';
        }

        value = Undefined.toZero(value);
        if (valueToTextMap) {
          text = ValueToText.lookupValueText(valueToTextMap, value);
        } else {
          text = FormatParse.getFormattedValueText(value, formatString);
        }
        break;

      case DataType.Boolean:
        value = Undefined.toFalse(value);
        if (valueToTextMap) {
          text = ValueToText.lookupValueText(valueToTextMap, value);
        } else {
          text = FormatParse.getFormattedValueText(value, formatString);
        }
        break;

      case DataType.Date:
        text = FormatParse.getFormattedDateText(value, formatString);
        break;
    }

    return text;
  }
}
