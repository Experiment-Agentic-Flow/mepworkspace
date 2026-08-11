import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CustomerDataMigrationComponent } from './customer-data-migration.component';
import { CustomerDataComponent } from './customer-data.component';

@Component({
  imports: [CustomerDataComponent, CustomerDataMigrationComponent],
  selector: 'lcs-navigation-dropdown',
  template: `
    <button title="More" [attr.popovertarget]="popoverId" popovertargetaction="toggle" [style.anchor-name]="anchorName">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
        <path
          d="M10.59 10.59c-.78.78-.78 2.05 0 2.83s2.05.78 2.83 0 .78-2.05 0-2.83-2.05-.78-2.83 0m0-7c-.78.78-.78 2.05 0 2.83s2.05.78 2.83 0 .78-2.05 0-2.83-2.05-.78-2.83 0m0 14c-.78.78-.78 2.05 0 2.83s2.05.78 2.83 0 .78-2.05 0-2.83-2.05-.78-2.83 0"
        />
      </svg>
    </button>

    <div #popoverEl [id]="popoverId" popover [style.position-anchor]="anchorName">
      @if (customerDataComponent.isCustomerDataAdmin()) {
        <a href="#" (click)="popoverEl.hidePopover(); customerDataComponent.open()">Manage customer data</a>
      }

      @if (customerDataMigrationComponent.isCustomerDataAdmin()) {
        <a href="#" (click)="popoverEl.hidePopover(); customerDataMigrationComponent.open()">Migrate customer layers</a>
      }
      <a href="/logout">Logout</a>
    </div>

    <lcs-customer-data #customerDataComponent />
    <lcs-customer-data-migration #customerDataMigrationComponent />
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: `
    button {
      padding: 0;
      margin: 1px;

      &:not(:hover) {
        border-color: transparent;
        background: none;
      }
    }

    div[popover] {
      margin: 2px;
      justify-self: anchor-center;
      top: 18px;

      a {
        display: block;
        padding: 8px;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  `,
})
export class NavigationDropdownComponent {
  protected readonly popoverId = `popover-${randomId()}`;
  protected readonly anchorName = `--anchor-${this.popoverId}`;

  logout() {
    window.location.href = '/logout';
  }
}

function randomId() {
  return Math.random().toString(36).substring(2, 15);
}
