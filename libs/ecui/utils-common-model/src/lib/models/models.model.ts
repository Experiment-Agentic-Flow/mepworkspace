export enum Currency {
  USD = "USD",
  GBP = "GBP",
  CHF = "CHF"
}

import { DataType } from '@mescius/wijmo';
export { DataType };

// bitmap representation of DataType, suitable for representing a set of DataTypes
export enum DataTypeMask {
  // tslint:disable: no-bitwise
  None = 0,
  Object = 1 << DataType.Object,
  String = 1 << DataType.String,
  Number = 1 << DataType.Number,
  Date = 1 << DataType.Date,
  Boolean = 1 << DataType.Boolean,
  All = (1 << DataType.String) | (1 << DataType.Number) | (1 << DataType.Date) | (1 << DataType.Boolean),
  AllButBoolean = (1 << DataType.String) | (1 << DataType.Number) | (1 << DataType.Date) | (1 << DataType.Object),
}

// reconsider where this should live
export class QuantityAndUnit {
  constructor(public quantity: number, public unitCode: string) {
  }
}

// reconsider where this should live
export interface NameAndId {
  id: string;
  name: string;
}


// reconsider where this should live
export class FieldChange {
  constructor(public fieldName: string, public fromValue: any, public toValue: any) {
  }
  // For Change Management only
  fieldDisplayName: string;
  dataType: DataType;
  formatString: string;
  valueToTextMap: ValueToText[];
}

export interface UtilsConfig {
  production: boolean;
}

export enum DataEntryMode {
  None = 0,
  TextInput = 1,
  AutoComplete = 2,
  ComboBox = 3,
  CheckboxComboBox = 4,
  UnitComboBox = 5,
  // It's estimate specific, needs revisit when refactoring spreadsheet component for CL
  WbsItemComboBox = 6,
  CustomCheckBox = 7,
  Button = 8
}

// minimum info on a field
export interface FieldInfoBase {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
}

export class ValueToText {
  constructor(public value: string | number | boolean, public text: string, public translationKey?: string) {
  }

  static lookupValueText(entries: ValueToText[], value: string | number | boolean): string {
    const match = entries.find(entry => entry.value == value);

    if (match)
        return match.text;

    const missing = entries.find(entry => entry.value == undefined);

    return missing ? missing.text : undefined;
  }
}

// catch some parameter type errors
export type AlignText = "" | "left" | "center" | "right";

export interface ItemField {
  id: string;
  fieldName: string;
}

export interface ItemFieldWithType extends ItemField {
  recTypeId: string;
}

export enum SortCompareMode {
  Normal = 0,
  NonSmartNumber = 1,
  NonLocale = 2
}

// minimum info on a sort
export interface SortInfo extends FieldInfoBase {
  descending: boolean;
  compareMode: SortCompareMode;
}

export interface SortCompare  {
  fieldName: string;
  dataType: DataType;
  descending: boolean;
  compareMode: SortCompareMode;
}

// FieldInfo is like WinEst FieldInfo + SpreadCol

export class FieldInfo implements FieldInfoBase {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  align: AlignText;
  width: number;
  format: string;
  minLengthOrValue: number | undefined; // for string field length or number field value
  maxLengthOrValue: number | undefined; // for string field length or number field value
  readOnly: boolean;
  nonEditable: boolean;
  dataEntryMode: DataEntryMode; // this is an optional preferred way for the user to interact with this field
  displayAsIcon: boolean;
  // this is an optional way to map a set of values to a text value.  This can be used to conver an enum (or number) to an equivalent (translated) text value
  // or to lookup an icon name based on a value.  For example, you might have a boolean Status value that you want to display on the grid
  // as blank if false, and a warning triangle if true.
  // valueToTextMap = [{ value: true, "warning_icon" }];
  // Or you have an enum with values like LessThan, GreaterThan, EqualTo and you want to display
  // "Greater than", "Less than, "Equal to" or more likely translated localized text.
  // valueToTextMap = [{ value: Compare.LessThan, "Less than",  value: Compare.GreaterThan, "Greater than",  value: Compare.EqualTo, "Equal to",  }];
  // Another example: you have a string field that can be "left", "center" or "right" and you want to show little images for each
  // valueToTextMap = [{ value: "left", "left_icon" }, { value: "right", "right_icon" }, { value: "center", "middle_icon" }, ];
  valueToTextMap: ValueToText[];

  constructor(fieldName: string, fieldDisplayName: string, dataType: DataType, align?: AlignText, width?: number, format?: string, readOnly: boolean = false) {
      this.fieldName = fieldName;
      this.fieldDisplayName = fieldDisplayName;
      this.dataType = dataType;

      if (align === undefined)
          align = (dataType === DataType.Number) ? "right" : "left";

      if (width === undefined)
          width = (dataType === DataType.Number) ? 100 : 200;

      if (format === undefined)
          format = (dataType === DataType.Number) ? "N" : "";

      this.align = align;
      this.width = width;
      this.format = format;
      this.readOnly = readOnly;
      this.nonEditable = false;
  }

  static clone(fieldInfo: FieldInfo) {
      const cloned = new FieldInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType);
      Object.assign(cloned, fieldInfo);
      if (fieldInfo.valueToTextMap)
          cloned.valueToTextMap = fieldInfo.valueToTextMap.map(elem => new ValueToText(elem.value, elem.text, elem.translationKey));

      return cloned;
  }
}

export class SimpleColumnInfo implements ColumnInfo {
  fieldName: string;
  fieldDisplayName: string; // could always look this up, but makes sense to do that one and store
  label = "";
  dataType: DataType;
  align: AlignText = "left";
  width: number;
  format = "";
  minLengthOrValue: number | undefined; // for string field length or number field value
  maxLengthOrValue: number | undefined; // for string field length or number field value
  readOnly: boolean;
  nonEditable: boolean; // is this column typeable into, based on the data
  hidden: boolean;
  visible: boolean;
  dataEntryMode: DataEntryMode;
  displayAsIcon: boolean;
  valueToTextMap: [{ value: string | number | boolean, text: string }]; // see FieldInfo class for meore detail
  locked: boolean; // has the user locked out editing, even though the data type allows it.  This a so a particulatr view can be made that certain columns that are normally editble be not editable
  placeholder?: string;
  
  constructor(
      fieldName: string,
      fieldDisplayName: string,
      dataType: DataType,
      width: any = 60,
      align: AlignText = "left",
      format?: string,
      readOnly: boolean = false) {
      this.label = fieldDisplayName; //initially
      this.dataType = dataType;
      this.fieldDisplayName = fieldDisplayName;
      this.fieldName = fieldName;
      this.width = width;
      this.align = align ? align : (dataType == DataType.Number ? "right" : "left");
      this.readOnly = readOnly;
      this.format = format ? format : (dataType == DataType.Number ? "V8:Z+" : "");
      this.hidden = false;
      this.nonEditable = false;
      this.locked = false;
      this.visible = true;
      this.dataEntryMode = DataEntryMode.TextInput;
  }
}

export interface ColumnInfo extends FieldInfo {
  label: string;
  hidden: boolean;
  visible: boolean; // this is usually just "! hidden", but not necessarily.  "hidden" is user-settable state, whereas visible is used by the grid
  locked: boolean;
  placeholder?: string
}

export class TemplateFieldInfo  {
  templateTableTypeId: string;
  templateTestProperty: (string) | ((item: object) => boolean);

  fieldInfo: FieldInfo;

  constructor(fieldInfo: FieldInfo, templateTableTypeId: string, templateTestProperty: (string) | ((item: object) => boolean), isReadOnly: boolean = false) {
      this.fieldInfo = fieldInfo;
      this.templateTableTypeId = templateTableTypeId;
      this.templateTestProperty = templateTestProperty;
  }
}

export enum ConditionCriteria {
  LessThan = 0,
  LessThanOrEqualTo = 1,
  EqualTo = 2,
  GreaterThanOrEqualTo = 3,
  GreaterThan = 4,
  NotEqualTo = 5,
  Contains = 6,
  BeginsWith = 7,
  EndsWith = 8,
  IsAssigned = 9,
  InSetOfValues = 10,
  Between = 11,
  None = 12
}

// something like a WinEst condition member
export interface ConditionInfo extends FieldInfoBase {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  criteria: ConditionCriteria;
  matchCase: boolean; // for string data
  value: any;
  value2: any;    
  compareToOtherFieldName: string;
  // if you have an array of conditions, they get ANDed together.  If you want to OR this
  // condition to the previous condition in the array, set booleanOr to `true`
  booleanOr: boolean;
  not: boolean;
  setOfValues: (string | number | boolean | Date)[];
}

// Assumption: Changes are flatterned, ie. no parent-child changes; subjected to final design based on Kafka

  // Note from DVR: Can we get rid of the word Model in this class here?  We generally don't include the work "Model" in our 
  // ViewModels on the client. 

export enum ChangeType {
  Update = "Update",
  Add = "Add",
  Delete = "Delete"
}

export enum ChangeMethod {
  Unknown = "Unknown",
  Edit = "EditItem",
  CellEdit = "CellEdit",
  CellPaste = "CellPaste",
  CellFillDown = "CellFillDown",
  CellFillUp = "CellFillUp",
  CellDelete = "CellDelete",
  CellCut = "CellCut",
  Initialize = "Initialize",
  RowCut = "RowCut",
  RowPaste = "RowPaste",
  RowPasteInsert = "RowPasteInsert",
  RowAdd = "RowAdd",
  RowDelete = "RowDelete",
  RowUpdate = "RowUpdate",
  RowDuplicate = "RowDuplicate",
  SelectFromList = "SelectFromList",
  AddQuantity = "AddQuantity",
  SubtractQuantity = "SubtractQuantity",
  ReplacePass = "ReplacePass",
  RemovePass = "RemovePass",
  UpdateQuantity = "UpdateQuantity",
  AddItemFromBrowser = "AddItemFromBrowser",
  ReferencedItemDeleted = "ReferencedItemDeleted",
  ReferencedItemDeactivated = "ReferencedItemDeactivated",
  Recalculation = "Recalculation",
  Undo = "Undo",
  Redo = "Redo",
  Reprice = "Reprice",
  Duplicate = "Duplicate",
  CanvasLink = "CanvasLink",
  TakeoffId = "TakeoffId"
}
// DEV: Remember to add translation of new/updated methods to i18n json files
  
export class ChangeHistoryGroup {
  displayName: string;
  filters: {id: string, name: string}[] = [];
  ascending: boolean = true;
  selectedFilter: string;
  changeHistoryRows: ChangeHistoryRow[] = [];
  visible: boolean = true;
  canFilterByItem: boolean = false;

  constructor(public id: string, public objectTypeId: string) {}
}

export class UndoRedoEvent  {
  blockOp: boolean; // not really needed, but useful for UTs
  changes: UndoableChange[]; // an change could actually be a block of changes, a normal change just has one entry in the array
  uiContext: any;
  constructor(changes?: UndoableChange[], uiContext?: any) {
    this.blockOp = false;
    this.changes = changes ?? [];
    this.uiContext = uiContext;
  }  
}

export class UndoRedoStackEntry  {
  //blockType: UndoRedoBlockType;
  change: UndoableChange;
  uiContext: any;
  constructor(change: UndoableChange, uiContext?: any) {
    this.change = change;
    this.uiContext = uiContext;
  }  
}

// this is not exported, it internal to the UndoRedoStack - TODOSS
export class UndoRedoStartBlockStackEntry extends UndoRedoStackEntry {
  level: number;
  constructor (level: number, uiContext: any, changeType: ChangeType, changeMethod: ChangeMethod) {
      super({typeIdOfRecord: "", idOfRow:"", idOfRecord:"", changeType: changeType, changeMethod: changeMethod}, uiContext);
      this.level = level;
      //this.blockType = UndoRedoBlockType.StartBlock;
  }
}

// this is not exported, it internal to the UndoRedoStack - TODOSS
export class UndoRedoEndBlockStackEntry extends UndoRedoStackEntry {
    level: number;
    constructor (level: number) {
      super(undefined, undefined);
        this.level = level;
    }
}

// NOTE: the rest of these are interfaces, not classes!
// TODO: Delete them to avoid more names since TrackableChangeXXX do the same job
export interface UndoableChange {
    idOfRow: string;
    idOfRecord: string;
    typeIdOfRecord: string;
    changeType: ChangeType;
    changeMethod: ChangeMethod;
}

export interface UndoableChangeField extends UndoableChange {
    baseChangeFieldName: string;
    fromValues: {[fieldName: string]: any};
    toValues: {[fieldName: string]: any};
}

export interface UndoableChangeAddRecord extends UndoableChange {
    addedRecord: {id: string};
}

export interface UndoableChangeDeleteRecord extends UndoableChange {
    deletedRecord: {id: string};
}

export class ChangeHistoryRow {
  // Local time; convert if server uses different format
  dateOfChange: Date;
  // User's TID name and UUID
  userName: string;
  userId: string;
  // The type of object the change is related to. Could be type ID or class name. Used for filtering by container type (Estimate/CL)
  objectTypeId: string;
  // The ID of object the change is related to. 
  // Could be the object for EstimateItem which may include its Estimate; if not, parent ID is needed
  objectId: string;
  changeType: string;
  changeMethod: string;

  expandedSections: ChangeHistoryRowSection[] = [];

  // UI
  isExpanded = false;
  isHidden = false; // allow us to hide certain entries 
  changeTypeText: string;
  changeMethodText: string = "by Editing";
  toText: string = "to";
  rowTitle: string = "";
  changedBaseValueText: string = "";
  baseEntry: ChangeHistoryRowEntry;
}

export class ChangeHistoryRowSection {
  headerText: string;
  entries: ChangeHistoryRowEntry[];

  constructor(headerText = "") {
    this.entries = [];
    this.headerText = headerText;
  }
}

export class ChangeHistoryRowEntry {
    isFromToEntry: boolean;
    isLabelEntry: boolean;
    toText: string = "to";
    // See comments in ChangeHistoryRowComponent
    valuesHtml: string ="";    

    constructor(public labelText: string, public fromValueText: string, public toValueText?: string) {
        this.isLabelEntry = this.labelText != undefined; 
        if (fromValueText != undefined && toValueText == undefined) {
            this.isFromToEntry = false;
        } else {
            this.isFromToEntry = true;
        }

        this.valuesHtml = "";
        if (this.isLabelEntry) {
          this.valuesHtml = "&bullet;&nbsp;";
          // Ditto on <i>
          this.valuesHtml += `<i>${this.labelText}:</i>&nbsp;&nbsp;`;
        }
        this.valuesHtml += this.fromValueText;
        if (this.isFromToEntry) {
          this.valuesHtml += `&nbsp;&nbsp;<i>${this.toText}</i>&nbsp;&nbsp;${toValueText}`;
        }
    }
}