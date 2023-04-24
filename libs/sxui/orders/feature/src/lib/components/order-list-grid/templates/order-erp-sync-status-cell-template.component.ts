import { Component } from "@angular/core";
import { ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";

enum TextColor {
  Pending = '#464B52',
  InProgress = '#0063A3',
  Completed = '#006638',
  Failed = '#AB1F26'
};

enum BorderColor {
  Pending = '#464B52',
  InProgress = '#0063A3',
  Completed = '#1E8A44',
  Failed = '#DA212C'
}

@Component({
  template: `
    <div #erpStatusElement
      *dxTemplate="let cell of 'erpSyncStatusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div>
        <mep-chip *ngIf="cell.data.erpSyncStatus?.value"
          id="order-status-{{ cell.rowIndex }}"
          text="{{ cell.data.erpSyncStatus.value }}"
          [backgroundColor]="'#FFFFFF'"
          [color]="getTextColor(cell.data.erpSyncStatus.value)"
          [borderColor]="getBorderColor(cell.data.erpSyncStatus.value)"
          [showClearButton]="false">
        </mep-chip>

        <dx-tooltip *ngIf="cell.data.erpSyncStatus?.reason" [target]="erpStatusElement" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
          <div class="multiline">{{ cell.data.erpSyncStatus.reason }}</div>
        </dx-tooltip>
      </div>
    </div>
  `,
  styles: [`
    .dx-template-wrapper {
      height: 24px !important;
    }

    .multiline {
      max-width: 200px;
      white-space: normal;
      word-wrap: break-word;
    }
  `]
})

export class OrderErpSyncStatusCellTemplateComponent {
  public getTextColor = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case ProgressStatusEnum.Pending.toLocaleLowerCase():
        return TextColor.Pending;

      case ProgressStatusEnum.InProgress.toLocaleLowerCase():
        return TextColor.InProgress;

      case ProgressStatusEnum.Completed.toLocaleLowerCase():
        return TextColor.Completed;

      case ProgressStatusEnum.Failed.toLocaleLowerCase():
        return TextColor.Failed;
    };
  };

  public getBorderColor = (cellValue: string) => {
    switch(cellValue.toLocaleLowerCase()) {
      case ProgressStatusEnum.Pending.toLocaleLowerCase():
        return BorderColor.Pending;

      case ProgressStatusEnum.InProgress.toLocaleLowerCase():
        return BorderColor.InProgress;

      case ProgressStatusEnum.Completed.toLocaleLowerCase():
        return BorderColor.Completed;

      case ProgressStatusEnum.Failed.toLocaleLowerCase():
        return BorderColor.Failed;
    };
  };
}
