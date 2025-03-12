import { ViewColumnInfo, ViewState } from "@hcworkspace/ecui/ui-common";
import { DataTypeUtils, FieldPath, FormatParse } from "@hcworkspace/ecui/utils-common";
import { DataType } from "@hcworkspace/ecui/utils-common-model";
import { LabEqRateTable, LabEqRateTableMemberRow } from "./labeqratetable-viewrec-manager";


export class LabEqRateTableStatusBar {
    public labEqRateTable: LabEqRateTable;
    public statusbarEntries: ViewColumnInfo[] = [];
    public statusbarEntriesWithoutItem: ViewColumnInfo[] = [];  
    public prefixLabEqRateTable = "labEqRateTable";
    public prefixMember = "member";
    public showCaptionLabels = false;

    defaultStatusbarEntries: ViewColumnInfo[] = [
        //{label: "Rate Table:", fieldName: this.prefixLabEqRateTable + "."  + FieldPath.nameof<LabEqRateTable>("name")} as ViewColumnInfo, 
        {label: "Number of Members", fieldName: this.prefixLabEqRateTable + "."  + FieldPath.nameof<LabEqRateTable>("memberCount"), format: "", dataType: DataType.Number} as ViewColumnInfo, 
        {label: "Member", fieldName: this.prefixMember + "."  + FieldPath.nameof<LabEqRateTableMemberRow>("name"), format: "", dataType: DataType.String} as ViewColumnInfo, 
    ];  

    constructor(public viewState: ViewState) {
        this.loadEntries();
    }

    isSectionLabel(columnInfo: ViewColumnInfo): boolean{
        return columnInfo.fieldName.split(".").length <= 1;
    }

    private loadEntries() {
        const entries: ViewColumnInfo[] = [];      
        this.statusbarEntries = [];
        this.defaultStatusbarEntries.forEach(entry => {
            const copied = {} as ViewColumnInfo;
            Object.assign(copied, entry);
            if (this.showCaptionLabels == true || ! this.isSectionLabel(entry)) {
                entries.push(copied);
            }

            if (this.showCaptionLabels == false) {
                if (copied.fieldName.startsWith(this.prefixLabEqRateTable + "."))
                    copied.label = "Table " + copied.label;
                if (copied.fieldName.startsWith(this.prefixMember + "."))
                    copied.label = "Row " + copied.label;
            }
        });

        this.statusbarEntries = entries; 
        this.statusbarEntriesWithoutItem = entries.filter(ci => ci.fieldName.startsWith(this.prefixLabEqRateTable));               
    }

    statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => {
      let text = "";  
      if (columnInfo) {
          const parts = columnInfo.fieldName.split(".");
          if (parts.length > 1) {
              const prefix = parts[0];
              const prefixLength = prefix.length+1;
              const fieldName = columnInfo.fieldName.substring(prefixLength);

              switch (prefix) {
                  case this.prefixLabEqRateTable: {
                      if (this.labEqRateTable) {  
                        const value = this.labEqRateTable.getFieldValue(fieldName) ?? DataTypeUtils.defaultValueFromDataType(columnInfo.dataType);
                        text = FormatParse.getFormattedValueText(value, columnInfo.format);
                      }
                      break;
                  }
                  case this.prefixMember: {
                    const entity = this.viewState.getActiveViewRec() as LabEqRateTableMemberRow;
                    if (entity) {
                        const value = entity.getFieldValue(fieldName) ?? DataTypeUtils.defaultValueFromDataType(columnInfo.dataType);
                       
                        text = FormatParse.getFormattedValueText(value, columnInfo.format);
                    }
                    break;
                  }
              }
          }
      }
      return text;
    }
}