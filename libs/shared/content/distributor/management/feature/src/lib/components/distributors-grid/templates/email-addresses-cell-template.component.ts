import { Component } from '@angular/core';

@Component({
  selector: 'mep-email-addresses-template',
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

      <div #target>
        <mep-chip
          *ngIf="cell.data.contacts.length > 1"
          id="countOfEmails"
          [color]="'#252a2e'"
          [backgroundColor]="'#cbcdd6'"
          text="+ {{ cell.data.contacts.length - 1 }}"
          [showClearButton]="false">
        </mep-chip>

        <dx-tooltip *ngIf="cell.data" [target]="target" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
          <p class="no-margins" *ngFor="let email of dispalyEmails(cell.data.contacts.slice(1))">{{email}}</p>
        </dx-tooltip>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .container {
      display: flex;
      height: 100%;
      flex-direction: row;
      padding: 0;
    }

    .dx-template-wrapper {
      height: 24px !important;
      padding: 2px 0px;
    }

    .no-margins {
      margin: 0px;
    }
  `
  ],
  standalone: false
})
export class EmailAddressesCellTemplateComponent {
  dispalyEmails(contacts) {
    return contacts.map((contcat) => contcat.email);
  }
}
