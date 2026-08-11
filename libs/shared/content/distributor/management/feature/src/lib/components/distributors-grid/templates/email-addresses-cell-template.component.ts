import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-email-addresses-template',
  template: `
    <div
      *dxTemplate="let cell of 'emailAddressesTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.data.contacts.length >= 1) {
        <div class="container">
          <mep-chip
            id="mainEmailAddress"
            [color]="'#252a2e'"
            [backgroundColor]="'#cbcdd6'"
            text="{{ cell.data.contacts[0].email }}"
            [showClearButton]="false"
          >
          </mep-chip>

          <div #target>
            @if (cell.data.contacts.length > 1) {
              <mep-chip
                id="countOfEmails"
                [color]="'#252a2e'"
                [backgroundColor]="'#cbcdd6'"
                text="+ {{ cell.data.contacts.length - 1 }}"
                [showClearButton]="false"
              >
              </mep-chip>
            }

            @if (cell.data) {
              <dx-tooltip [target]="target" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
                @for (email of dispalyEmails(cell.data.contacts.slice(1)); track email) {
                  <p class="no-margins">{{ email }}</p>
                }
              </dx-tooltip>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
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
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmailAddressesCellTemplateComponent {
  dispalyEmails(contacts) {
    return contacts.map((contcat) => contcat.email);
  }
}
