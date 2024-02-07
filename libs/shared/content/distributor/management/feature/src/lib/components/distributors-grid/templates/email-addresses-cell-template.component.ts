import { Component } from '@angular/core';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'emailAddressesTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <div class="container" *ngIf="cell.data.contacts.length >= 1">
      <mep-chip
        id="mainEmailAddress"
        [color]="'#252a2e'"
        [backgroundColor]="'#cbcdd6'"
        text="{{ cell.data.contacts[0].email }}"
        [showClearButton]="false">
      </mep-chip>

      <mep-chip
        *ngIf="cell.data.contacts.length > 1"
        id="countOfEmails"
        [color]="'#252a2e'"
        [backgroundColor]="'#cbcdd6'"
        text="+ {{ cell.data.contacts.length - 1 }}"
        [showClearButton]="false">
      </mep-chip>
    </div>
  </div>
  `,
  styles: [`
    .container {
      display: flex;
      height: 100%;
      flex-direction: row;
    }

    .dx-template-wrapper {
      height: 24px !important;
      padding: 2px 0px;
    }

    .multiline {
      max-width: 200px;
      white-space: normal;
      word-wrap: break-word;
    }
  `
  ]
})
export class EmailAddressesCellTemplateComponent {}
