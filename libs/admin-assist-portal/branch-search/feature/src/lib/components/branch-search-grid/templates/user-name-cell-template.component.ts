import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-user-name-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'userNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="user-container">
        @if (cell.data.users.length > 0) {
          <modus-wc-tooltip [content]="cell.data.users[0] | fullName" position="bottom">
            <span class="truncate-text" id="userName{{ cell.rowIndex }}">{{ cell.data.users[0] | fullName }}</span>
          </modus-wc-tooltip>
        }

        @if (cell.data.users.length > 1) {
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
                <span>+{{ cell.data.users.length - 1 }}</span>
                <modus-wc-icon name="expand_more" size="xs"></modus-wc-icon>
              </div>
            </div>

            @for (item of cell.data.users | slice: 1; track item) {
              <div class="menu-item" slot="menu">
                <span>{{ item | fullName }}</span>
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

      .user-container {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
      }

      .user-container modus-wc-tooltip {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .user-container span[id^='userName'] {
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
export class UserNameCellTemplateComponent {
  constructor() {}
}
