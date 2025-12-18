import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { ClickOnEnterOrSpaceDirective, FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { ChangeType, ChangeHistoryRow } from '@hcworkspace/ecui/utils-common-model';

@Component({
  selector: 'twineworkspace-change-history-row',
  templateUrl: './change-history-row.component.html',
  styleUrls: ['./change-history-row.component.css'],
  imports: [TranslocoDirective, ClickOnEnterOrSpaceDirective, NgClass, FormatDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChangeHistoryRowComponent {
  protected change: ChangeHistoryRow;

  @Input({ required: true }) set changeHistoryRow(value: ChangeHistoryRow) {
    this.change = value;

    if (this.change.changeType === ChangeType.Add) {
      // For Add, double max length
      this.changePartMaxLength = '220px';
    }

    if (this.change.baseEntry && this.change.rowTitle) {
      this.expandPaddingTop = '22px';
    }
    else if (this.change.baseEntry || this.change.rowTitle) {
      this.expandPaddingTop = '12px';
    }
  }

  // Default for Update
  // The width of change history row is 340px, and 120px is the right width for displaying from/to values in one line,
  // still leaving room for field name. It's especially the case for description field, but in some cases, it might look a bit short.
  // That's good enough w/o adding more logic to handle corner cases. Breakdowns:
  // 323 (row) > 82 (label) + 110 (fromValue) + 20.45 (to) + 110 (toValue) = 322.45
  protected changePartMaxLength = '110px';

  // 2 x 2px + 20 (> icon height) = 24 (line h)
  protected expandPaddingTop = '2px';

  protected isExpanded = false;
}