import { EventEmitter } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { FormatParse } from '../localization/formatparse';
import { Undefined } from '../field/undefined';
import { ChangeHistoryRow, ChangeHistoryRowEntry, ChangeHistoryRowSection } from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfoBase, ValueToText, ChangeHistoryGroup } from '@hcworkspace/ecui/utils-common-model';
import { ChangeType, ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { Guid } from 'guid-typescript';

export class WaitingTextLogic {
  public waiting: boolean;
  public _dotDotDot: string;
  private _intervalId: number;
  private _messageBase: string;
  public message: string;
  public intervalMilli: number;

  constructor(_messageBase: string) {
      this.setBaseMessage(_messageBase);
      this._dotDotDot = "";
      this.waiting = false;
      this.message = this._messageBase + this._dotDotDot;
      this.intervalMilli = 750;
  }

  public setBaseMessage(message: string) {
    if ( ! message)
      message = "";
    if (message.endsWith("..."))
        message = message.substring(0, message.length-3);

    this._messageBase = message;
  }

  public start(delayedDisplay: number = 0) {
      this._dotDotDot = "";
      window.setTimeout(() => {
          this.waiting = true;
          this._intervalId = window.setInterval(() => {
              if (this._dotDotDot.length === 3)
                  this._dotDotDot = ""
              else
                  this._dotDotDot += "."

              this.message = this._messageBase + this._dotDotDot;
          }, this.intervalMilli);
      }, delayedDisplay)
  }

  public stop() {
      this.waiting = false;
      clearInterval(this._intervalId);
  }
}

export class ChangeModel {
  id: string;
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
  // Just number in case of incompatible types
  //changeType: number;
  // DVR: I think our standard types should be strings, and if users of history service want extras they can define them as their own strings
  changeType: ChangeType;
  // Further explanation of the change
  changeMethod: ChangeMethod;
  
  baseFieldName: string;

  // Note from DVR: There should be a primary change and then the related (cascaded) changes.  The cascaded changes should be sorted alphbetically by field display name
  values: HistoryFieldChange[] = [];

  // UI
  isExpanded = false;
  changeTypeText: string;
  changeMethodText: string;
  changeHistoryRow: ChangeHistoryRow;
}

// Helper to handle change history for containers like Estimate or CostLibrary (but somewhat neutral to them)
export class ChangeHelper {
  public waitingTextLogic: WaitingTextLogic;
  public viewChanged = new EventEmitter<boolean[]>();
  public groups: ChangeHistoryGroup[] = [];

  public selectedItems: {id: string, label: string}[];
  private selectedTypeId: string;
  protected changes: ChangeModel[] = [];
  
  constructor(public translation: TranslocoService) {
    this.waitingTextLogic = new WaitingTextLogic(translation ? translation.translate("loadingProgressText") : "Loading");
    this.createGroups();
    this.updateChangesForGroups();
  }

  languageChanged() {
      if (this.translation)
        this.waitingTextLogic.setBaseMessage(this.translation.translate("loadingProgressText"));
  }

  set isLoading(value: boolean) {
    if (value)
        this.waitingTextLogic.start();
    else
        this.waitingTextLogic.stop();
  }

  get isLoading():  boolean {
      return this.waitingTextLogic.waiting;
  }

  selectItems(items: {id: string, label: string}[], typeId: string) {
    this.selectedItems = items;
    this.selectedTypeId = typeId;
    this.updateChangesForGroups();
  }

  refreshChanges(groupId: string) {
    const group = this.groups.find(g => g.id === groupId);
    if (group) {
        this.updateChangesForGroup(group);
    }
  }

  protected createGroups() {}

  protected updateChangesForGroups() {
    this.groups.forEach(group => this.updateChangesForGroup(group));
  }

  private updateChangesForGroup(group: ChangeHistoryGroup) {
    let changes: ChangeModel[] = [];
    let multiSelection = false;
    
    if ( ! group.canFilterByItem) {
      changes = this.changes.filter(cm => cm.objectTypeId === group.objectTypeId);
    } else if (this.selectedItems && this.selectedItems.length) {
        changes = this.changes.filter(cm => cm.objectTypeId === group.objectTypeId);
        // Filter by item if applicable
        if (this.selectedTypeId === group.objectTypeId && group.canFilterByItem) {
          if (this.selectedItems.length === 1)  
            changes = changes.filter(cm => cm.objectId === this.selectedItems[0].id);
          else {
            multiSelection = true;
            changes = changes.filter(cm => this.selectedItems.some(item => cm.objectId === item.id));
          }
        }
    }
    
    // Then filter by field
    if (group.selectedFilter) {
        changes = changes.filter(filter => filter.values && filter.values.some(v => v.fieldName === group.selectedFilter));
    }
    
    changes = changes.sort((a, b) => {
        const t1 = a.dateOfChange.getTime();
        const t2 = b.dateOfChange.getTime();
        return group.ascending? (t1 - t2) : (t2 - t1);
    });

    const changeHistoryRows = [];
    changes.forEach(cm => {
      cm.changeHistoryRow = new ChangeHistoryRow();
      let label = "";
      if (multiSelection) {
        const selectedItem = this.selectedItems.find(item => cm.objectId === item.id);
        label = selectedItem?.label;
      }
      this.load(cm.changeHistoryRow, cm, label);
      changeHistoryRows.push(cm.changeHistoryRow);
    });

    group.changeHistoryRows = changeHistoryRows;
  }

  protected translate(key: string) {
    return this.translation ? this.translation.translate("changeHistory." + key) : key;
  }

  // this is the basic version of this, note that EstimateChangeHelper overrides this
  protected load(changeHistoryRow: ChangeHistoryRow, cm: ChangeModel, label = "") {
    changeHistoryRow.id = cm.id ?? Guid.create().toString();
    changeHistoryRow.dateOfChange = cm.dateOfChange;
    changeHistoryRow.userName = cm.userName;
    changeHistoryRow.userId = cm.userId;
    changeHistoryRow.objectTypeId = cm.objectTypeId;
    changeHistoryRow.objectId = cm.objectId;
    changeHistoryRow.rowTitle = label;
    changeHistoryRow.changeType = cm.changeType;
    changeHistoryRow.changeMethod = cm.changeMethod;

    // Hide Update per Tim
    if (cm.changeType !== ChangeType.Update) {
      changeHistoryRow.changeTypeText = cm.changeTypeText;
    }
    changeHistoryRow.changeMethodText = cm.changeMethodText;
    //changeHistoryRow.changedEntityDescripOrName = cm.changedEntityDescripOrName;

    let fieldChange = cm.values.find(v => v.fieldName === cm.baseFieldName);

    if (fieldChange) {
      changeHistoryRow.baseEntry = new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, fieldChange.formatFromValue(), fieldChange.formatToValue());
    }

    let remainder = cm.values.filter(item => item != fieldChange);

    if (cm.changeType == ChangeType.Update) {
      let recalcValues = remainder;

      if (recalcValues.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translate("recalculatedChanges")); //

        changeHistoryRow.expandedSections.push(expandedSection);
        recalcValues.forEach(fieldChange => {
          let entryFromText = fieldChange.formatFromValue();
          let entryToText = fieldChange.formatToValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryFromText, entryToText));
        });
      }
    } else if (cm.changeType == ChangeType.Add) {
      if (remainder.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translate("initialValues"));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach(fieldChange => {
          let entryText = fieldChange.formatFromValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText));
        });
      }
    } else if (cm.changeType == ChangeType.Delete) {
      if (remainder.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translate("existingValues"));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach(fieldChange => {
          let entryText = fieldChange.formatFromValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText));
        });
      }
    }
  }

  public receiveChanges(changes: ChangeModel[]) {
    this.changes.push(...changes);
    this.updateChangesForGroups();
  }

  // For CM UI RAD only
  // TODO: Delete these two when change notification is ready
  public receiveChange(cm: ChangeModel) {
    this.changes.push(cm);
    this.updateChangesForGroups();
  }  
}

export class HistoryFieldChange implements FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    format: string;
    valueToTextMap: ValueToText[];

    constructor(
        fieldInfo: {fieldName: string, fieldDisplayName: string, dataType: DataType, valueToTextMap: ValueToText[], format: string }, 
        public fromValue: any, 
        public toValue: any,
        objectHandler?: (fc: HistoryFieldChange, value: any, first?: boolean) => string)  {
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
        let text = "";
        const dataType = this.dataType;
        const valueToTextMap = this.valueToTextMap;
        let formatString = this.format;

        switch (dataType) {
          case DataType.String:
            text = '"' + (value ?? "") + '"';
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
                if (typeof elem === "object") {
                  if (this.objectHandler) {
                    elemText = this.objectHandler(this, elem, i == 0);
                  }
                }
                else if (valueToTextMap) {
                  elemText = ValueToText.lookupValueText(valueToTextMap, elem);
                }

                if (elemText) {
                  values.push(elemText);
                }
              }

              if (values.length === 0 && this.emptyArrayHandler) {
                  text = this.emptyArrayHandler(this);
              } else {
                  text = values.join(", ");
              }
            }
            break;

          case DataType.Number:
            formatString = this.format || "V4:S+:Z+";
            
            // force zero display
            if (formatString.includes(":Z-")) {
              formatString = formatString.replace(":Z-", "")
            } 
            
            if ( ! formatString.includes(":Z+")) {
              formatString = formatString += ":Z+";
            }

            // force separator display
            if (formatString.includes(":S-")) {
              formatString = formatString.replace(":S-", "")
            } 
            
            if ( ! formatString.includes(":S+")) {
              formatString = formatString += ":S+";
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