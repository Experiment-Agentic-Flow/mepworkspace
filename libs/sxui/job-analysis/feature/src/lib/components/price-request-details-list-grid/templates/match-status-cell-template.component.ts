import { Component } from '@angular/core';

enum TextColor {
  MainPrice = '#FFFFFF',
  NoMatch = '#FFFFFF',
  AltOnlyPrice = '#252A2E',
  NoDistPrice = '#FFFFFF',
}

enum BackgroundColor {
  MainPrice = '#006638',
  NoMatch = '#DA212C',
  AltOnlyPrice = '#FBAD26',
  NoDistPrice = '#DA212C',
}

@Component({
  selector: 'mep-match-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'matchStatusCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.data.matchStatus) {
        <mep-chip
          id="matchStatus"
          text="{{ cell.data.matchStatus }}"
          [color]="getTextColor(cell.data.matchStatus)"
          [backgroundColor]="getBackgroundColor(cell.data.matchStatus)"
          [showClearButton]="false"
        ></mep-chip>
      }
    </div>
  `,
  standalone: false,
})
export class MatchStatusCellTemplateComponent {
  public getTextColor = (cellValue: string) => {
    return this.getEnumValue(TextColor, cellValue);
  };

  public getBackgroundColor = (cellValue: string) => {
    return this.getEnumValue(BackgroundColor, cellValue);
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.replace(/\s/g, '').toLowerCase());

    return key ? enumObject[key] : '';
  }
}
