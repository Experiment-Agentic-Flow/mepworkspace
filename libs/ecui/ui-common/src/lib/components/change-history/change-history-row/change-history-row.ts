import { ChangeType } from "@hcworkspace/ecui/utils-common";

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
  changeType: ChangeType;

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

        this.valuesHtml = "&bullet;&nbsp;";
        if (this.isLabelEntry) {
          // Ditto on <i>
          this.valuesHtml += `<i>${this.labelText}:</i>&nbsp;&nbsp;`;
        }
        this.valuesHtml += this.fromValueText;
        if (this.isFromToEntry) {
          this.valuesHtml += `&nbsp;&nbsp;<i>${this.toText}</i>&nbsp;&nbsp;${toValueText}`;
        }
    }
}
