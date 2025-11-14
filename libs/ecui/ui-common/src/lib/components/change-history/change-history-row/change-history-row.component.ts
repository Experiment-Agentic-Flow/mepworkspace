import { Component, Input } from '@angular/core';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { ChangeHistoryRow } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIf, NgClass, NgFor } from '@angular/common';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

@Component({
    selector: 'twineworkspace-change-history-row',
    templateUrl: './change-history-row.component.html',
    styleUrls: ['./change-history-row.component.css'],
    imports: [TranslocoDirective, NgIf, ClickOnEnterOrSpaceDirective, NgClass, NgFor, UtilsCommonModule]
})
export class ChangeHistoryRowComponent {
    get change() { return this._change; }
    @Input() set change(value: ChangeHistoryRow) {
        this._change = value ?? new ChangeHistoryRow();  // not sure why value would ever be undefined, but it does happen - should try to track this down
        if (value) {
          if (value.changeType === ChangeType.Add) {
              // For Add, double max length
              this.changePartMaxLength = '220px';
          }

          if (value.baseEntry && value.rowTitle) {
            this.expandPaddingTop = '22px';
          }
          else if (value.baseEntry || value.rowTitle) {
            this.expandPaddingTop = '12px';
          }

          if (value.baseEntry) {
            // Since font weight 600 doesn't look obvious w/ size 10px, just use italic to make it stand out and consistent w/ to label.
            // It's better than using <u> or <em>
            this.valuesHtml = "";
            if (value.baseEntry.isLabelEntry)
              this.valuesHtml = `<i>${value.baseEntry.labelText}:</i>&nbsp;&nbsp;`;

            this.valuesHtml += value.baseEntry.fromValueText;
            if (value.baseEntry.isFromToEntry) {
              this.valuesHtml += `&nbsp;&nbsp;<i>${value.toText}</i>&nbsp;&nbsp;${value.baseEntry.toValueText}`;
            }
          }
        }
    }

    // Default for Update
    // The width of change history row is 340px, and 120px is the right width for displaying from/to values in one line,
    // still leaving room for field name. It's especially the case for description field, but in some cases, it might look a bit short.
    // That's good enough w/o adding more logic to handle corner cases. Breakdowns:
    // 323 (row) > 82 (label) + 110 (fromValue) + 20.45 (to) + 110 (toValue) = 322.45
    changePartMaxLength = '110px';

    // 2 x 2px + 20 (> icon height) = 24 (line h)
    expandPaddingTop = '2px';

    // Since the texts of label, from/to values could be long (like name of an Est Wbs for label and long texts for from/to), it's hard to 
    // display them within the width of the row, so the solution is to format them as HTML and then set in span, allowing browser to wrap
    // the long text in lines. A slight drawback is wrapped lines may not be indented.
    valuesHtml: string ="";

    private _change = new ChangeHistoryRow();
}