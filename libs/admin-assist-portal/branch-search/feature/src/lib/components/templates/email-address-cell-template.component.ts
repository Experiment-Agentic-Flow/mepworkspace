import { Component } from "@angular/core";

@Component({
  selector: 'mep-email-address-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'emailAddressTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="email-address-container">
        <span id="emailAddress{{cell.rowIndex}}" *ngIf="cell.data.users.length > 0">{{ cell.data.users[0].emailAddress }}</span>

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
            <span>{{ item.emailAddress }}</span>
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
      
    .email-address-container {
      display: flex;
      flex-direction: row;
      gap: 10px;
    }

    .label-container {
      display: flex;
      flex-direction: row;
      gap: 5px;
    }
  `],
  standalone: false
})
export class EmailAddressCellTemplateComponent {
  constructor() {}
}