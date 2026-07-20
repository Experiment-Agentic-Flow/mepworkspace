import { DataEntryMode, DataType, AlignText, ValueToText } from '@hcworkspace/ecui/utils-common-model';
import { TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { TextInputRules } from '@hcworkspace/ecui/utils-common';

export class DataEntryInfo {
  // TODO: restore: implements ColumnInfo {
  fieldName: string;
  fieldDisplayName: string;
  dataTestField?: string = '';
  dataType: DataType;
  align: AlignText;
  width: any;
  colClassNumber: number;
  format: string;
  isReadOnly: boolean;
  nonEditable: boolean; // is this column typeable into, based on the data
  hidden: boolean;
  visible: boolean;
  locked: boolean; // has the user locked out editing, even though the data type allows it
  dataEntryMode: DataEntryMode;
  textInputLogicMode?: TextInputLogicMode;
  textInputRules?: TextInputRules;
  required: boolean;
  valueToTextMap?: ValueToText[];
  dateTimeValidator?: (date: Date) => boolean;

  constructor(
    dataEntryMode: DataEntryMode,
    fieldName: string,
    dataType: DataType,
    fieldDisplayName: string,
    width: any = 60,
    align: AlignText = 'left',
    format?: string,
    textInputLogicMode?: TextInputLogicMode,
    textInputRules?: TextInputRules,
    isReadOnly: boolean = false,
    valueToTextMap?: ValueToText[]
  ) {
    //this.index = index;
    this.dataEntryMode = dataEntryMode;
    this.dataType = dataType;
    this.fieldDisplayName = fieldDisplayName;
    this.fieldName = fieldName;
    this.width = width;
    this.align = align;
    this.isReadOnly = isReadOnly;
    this.format = format ? format : '';
    this.hidden = false;
    this.nonEditable = false;
    this.locked = false;
    this.visible = true;
    this.textInputRules = textInputRules;
    ((this.textInputLogicMode = textInputLogicMode), (this.valueToTextMap = valueToTextMap));
  }
}
