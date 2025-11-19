import { Component, Input } from "@angular/core";
import { ViewColumnInfo } from '../../view/view-info';
import { FieldPath, FormatParse } from "@hcworkspace/ecui/utils-common";
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { NgFor, NgClass, NgIf } from "@angular/common";

@Component({
  selector: "statusbar",
  templateUrl: "./statusbar.component.html",
  styleUrls: ["statusbar.component.css"],
  imports: [NgFor, NgClass, NgIf]
})
export class StatusBarComponent {
    @Input() columnInfos: ViewColumnInfo[] = [];
    @Input() dataItem: object;  // Still needed?
    @Input() entryTextGetter: (columnInfo: ViewColumnInfo) => string;

    isSectionLabel(columnInfo: ViewColumnInfo) {
        return ! columnInfo.fieldName || columnInfo.fieldName.split(".").length <= 1;
    }

    getEntryLabel(columnInfo: ViewColumnInfo): string {
        let text = "";
        if (columnInfo)
            text = columnInfo.label ?? columnInfo.fieldDisplayName;

        return text;
    }

    getEntryText(columnInfo: ViewColumnInfo): string {
        let text = "";
        if (columnInfo) {
            if (this.entryTextGetter)
                text = this.entryTextGetter(columnInfo);
            else if (this.dataItem) {
                const value = FieldPath.getValueFromPropertyPath(this.dataItem, columnInfo.fieldName);
                if (value !== undefined)
                    text = FormatParse.getFormattedValueText(value, columnInfo.format);
            }
        }

        return text;
    }

    entryAlign(columnInfo: ViewColumnInfo): string {
        let rightAlign = true; // mostly status bar will show numbers
        if (columnInfo) { 
            if (columnInfo.align)
                rightAlign = columnInfo.align === "right"; // if we do have align info, we will ignore center and do either right or left
            else if (columnInfo.dataType !== undefined)
                rightAlign = columnInfo.dataType === DataType.Number; // if we don't have align info, we will go by dataType 
        }

        return rightAlign ? "right" : "left";
    }
}