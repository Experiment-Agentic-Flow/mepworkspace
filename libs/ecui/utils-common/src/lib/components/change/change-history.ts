import { EventEmitter } from "@angular/core";
import { TranslocoService } from "@ngneat/transloco";
import { FormatParse, Undefined } from "@hcworkspace/ecui/utils-common";
import { ChangeHistoryRow, ChangeHistoryRowEntry, ChangeHistoryRowSection } from "libs/ecui/ui-common/src/lib/components/change-history/change-history-row/change-history-row";
import { WaitingTextLogic } from "libs/ecui/ui-common/src/lib/components/waiting-text/waiting-text-logic";
import { DataType } from "../field/datatype";
import { FieldInfoBase, ValueToText } from "../field/fieldinfo";
import { ChangeMethod } from "./change-method";
import { ChangeType } from "./change-type";

// Assumption: Changes are flatterned, ie. no parent-child changes; subjected to final design based on Kafka

  // Note from DVR: Can we get rid of the word Model in this class here?  We generally don't include the work "Model" in our 
  // ViewModels on the client. 
  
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
  //changedEntityDescripOrName: string;

  changeHistoryRow: ChangeHistoryRow;

/*
  loadChangeHistory(changeHistoryRow: ChangeHistoryRow) {
    let cm = this;
    changeHistoryRow.dateOfChange = cm.dateOfChange;
    changeHistoryRow.userName = cm.userName;
    changeHistoryRow.userId = cm.userId;
    changeHistoryRow.objectTypeId = cm.objectTypeId;
    changeHistoryRow.objectId = cm.objectId;

    changeHistoryRow.changeTypeText = cm.changeTypeText;
    changeHistoryRow.changeMethodText = cm.changeMethodText;
    changeHistoryRow.changedEntityTypeNameText = "";

    let fieldChange = cm.values.firstOrDefault(v => v.fieldName === cm.baseFieldName);

    if (fieldChange) {
      changeHistoryRow.baseEntry = new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, fieldChange.formatFromValue(), fieldChange.formatToValue());
    }

    let remainder = cm.values.filter(item => item != fieldChange);

    if (cm.changeType == ChangeType.Update) {
      if (remainder.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translation.translate("changeHistory.recalculatedChanges")); //

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach(fieldChange => {
          let entryFromText = fieldChange.formatFromValue();
          let entryToText = fieldChange.formatToValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryFromText, entryToText));
        });
      }
    }else if (cm.changeType == ChangeType.Add) {
      if (remainder.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translation.translate("changeHistory.initialValues"));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach(fieldChange => {
          let entryText = fieldChange.formatToValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText));
        });
      }
    }
*/
}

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

// Helper to handle change history for containers like Estimate or CostLibrary (but somewhat neutral to them)
export class ChangeHelper {
  waitingTextLogic: WaitingTextLogic;
  viewChanged = new EventEmitter<boolean[]>();
  groups: ChangeHistoryGroup[] = [];
  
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
    const group = this.groups.firstOrDefault(g => g.id === groupId);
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
    
    if (this.selectedItems && this.selectedItems.length) {
        changes = this.changes.filter(cm => cm.objectTypeId === group.objectTypeId);
        // Filter by item if applicable
        if (this.selectedTypeId === group.objectTypeId && group.canFilterByItem) {
          if (this.selectedItems.length === 1)  
            changes = changes.filter(cm => cm.objectId === this.selectedItems[0].id);
          else {
            multiSelection = true;
            changes = changes.filter(cm => this.selectedItems.any(item => cm.objectId === item.id));
          }
        }
        // Then filter by field
        if (group.selectedFilter) {
            changes = changes.filter(filter => filter.values && filter.values.any(v => v.fieldName === group.selectedFilter));
        }
        changes = changes.sort((a, b) => {
            const t1 = a.dateOfChange.getTime();
            const t2 = b.dateOfChange.getTime();
            return group.ascending? (t1 - t2) : (t2 - t1);
        });
    }

    const changeHistoryRows = [];
    changes.forEach(cm => {
      cm.changeHistoryRow = new ChangeHistoryRow();
      if ( ! multiSelection) {
        this.load(cm.changeHistoryRow, cm);
      } else {
        const selectedItem = this.selectedItems.firstOrDefault(item => cm.objectId === item.id);
        this.load(cm.changeHistoryRow, cm, selectedItem?.label);
      }
      changeHistoryRows.push(cm.changeHistoryRow);
    });

    group.changeHistoryRows = changeHistoryRows;
  }

  translate(key: string) {
    return this.translation ? this.translation.translate("changeHistory." + key) : key;
  }

  // this is the basic version of this, note that EstimateChangeHelper overrides this
  load(changeHistoryRow: ChangeHistoryRow, cm: ChangeModel, label = "") {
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

    let fieldChange = cm.values.firstOrDefault(v => v.fieldName === cm.baseFieldName);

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

  private selectedItems: {id: string, label: string}[];
  private selectedTypeId: string;
  
  // For CM UI RAD only
  // TODO: Delete these two when change notification is ready
  receiveChange(cm: ChangeModel) {
    this.changes.push(cm);
    this.updateChangesForGroups();
  }
  changes: ChangeModel[] = [];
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