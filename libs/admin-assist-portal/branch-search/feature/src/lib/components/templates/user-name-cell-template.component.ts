import { Component } from "@angular/core";

@Component({
  selector: 'mep-user-name-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'userNameTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="user-container">
        <modus-wc-tooltip *ngIf="cell.data.users.length > 0" [content]="cell.data.users[0] | fullName" position="bottom">
          <span class="truncate-text" id="userName{{cell.rowIndex}}">{{ cell.data.users[0] | fullName }}</span>
        </modus-wc-tooltip>

        <modus-wc-dropdown-menu 
          *ngIf="cell.data.users.length > 1" 
          button-color="primary" 
          button-size="xs" 
          button-variant="outlined" 
          menu-offset="10" 
          menu-placement="bottom-start" 
          menu-size="md"
          >
          <div slot="button">
            <div class="label-container">
              <span class="margin-bottom-2">+{{ cell.data.users.length - 1 }}</span>
              <modus-wc-icon name="expand_more" size="xs"></modus-wc-icon>
            </div>
          </div>

          <div class="menu-item" slot="menu" *ngFor="let item of cell.data.users | slice:1">
            <span>{{ item | fullName }}</span>
          </div>
        </modus-wc-dropdown-menu>
      </div>
    </div>
  `,
  styles: [`
    .margin-bottom-2 {
      margin-bottom: 2px;
    }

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

    .user-container span[id^="userName"] {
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
  `],
  standalone: false
})
export class UserNameCellTemplateComponent {
  constructor() {}
}