import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-phone-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'phoneTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="phone-container">
        @if (cell.data.phones.length > 0) {
          <modus-wc-tooltip [content]="cell.data.phones[0] | phoneNumberFormat" position="bottom">
            <span class="truncate-text" id="phone{{ cell.rowIndex }}">{{
              cell.data.phones[0] | phoneNumberFormat
            }}</span>
          </modus-wc-tooltip>
        }

        @if (cell.data.phones.length > 1) {
          <modus-wc-dropdown-menu
            button-color="primary"
            button-size="xs"
            button-variant="outlined"
            menu-offset="10"
            menu-placement="bottom-start"
            menu-size="md"
          >
            <div slot="button">
              <div class="label-container">
                <span>+{{ cell.data.phones.length - 1 }}</span>
                <modus-wc-icon name="expand_more" size="xs"></modus-wc-icon>
              </div>
            </div>

            @for (item of cell.data.phones | slice: 1; track item) {
              <div class="menu-item" slot="menu">
                <span>{{ item | phoneNumberFormat }}</span>
              </div>
            }
          </modus-wc-dropdown-menu>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .menu-item {
        padding: 10px;
      }

      .phone-container {
        display: flex;
        flex-direction: row;
        gap: 10px;
        align-items: center;
      }

      .phone-container modus-wc-tooltip {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .phone-container span[id^='phone'] {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .label-container {
        display: flex;
        flex-direction: row;
        gap: 5px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PhoneCellTemplateComponent {
  constructor() {}
}
