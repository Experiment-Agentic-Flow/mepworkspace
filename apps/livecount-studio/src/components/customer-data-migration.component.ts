import { Component, computed, ElementRef, signal, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mepClaims, tidAccessToken } from '../utils/access';
import { storedSignal } from '../utils/stored-signal';
import { migrateLayersServiceRootUrl, migrateLayersServiceRootUrls } from '../utils/studio-env';

@Component({
  selector: 'lcs-customer-data-migration',
  imports: [FormsModule],
  template: `<dialog #dialog closedBy="any">
    <h1>MIGRATE CUSTOMER LAYERS</h1>

    <label>Customer ID: <input type="text" placeholder="Customer ID" [(ngModel)]="customerId" /></label>
    <br />
    <br />
    <label>New Customer ID: <input type="text" placeholder="New Customer ID" [(ngModel)]="newCustomerId" /></label>

    <hr />

    <select [(ngModel)]="migrateLayersServiceRootUrl">
      @for (url of migrateLayersServiceRootUrls; track url) {
        <option [value]="url">{{ url }}</option>
      }
    </select>
    <br />
    <br />
    <button (click)="migrateCustomerLayers()" [disabled]="inProgress() || !customerId() || !newCustomerId()">
      MIGRATE {{ migrateLayersServiceUrl() }}
    </button>
  </dialog>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: `
    dialog {
      select {
        margin-right: 10px;
      }

      button {
        padding: 10px;
        font-weight: bolder;

        &:not(:disabled) {
          background-color: #0063a3;
          color: #fff;
        }
      }
    }
  `,
})
export class CustomerDataMigrationComponent {
  readonly isCustomerDataAdmin = computed(() => mepClaims()?.role?.includes('xs-admin-offboarding'));

  protected readonly customerId = storedSignal('customerId', '');
  protected readonly newCustomerId = storedSignal('newCustomerId', '');

  protected readonly migrateLayersServiceRootUrls = migrateLayersServiceRootUrls;
  protected readonly migrateLayersServiceRootUrl = migrateLayersServiceRootUrl;
  protected readonly migrateLayersServiceUrl = computed(
    () => `${this.migrateLayersServiceRootUrl()}/layers/${this.customerId()}/migrate/${this.newCustomerId()}`
  );

  protected readonly inProgress = signal(false);

  protected async migrateCustomerLayers() {
    const url = this.migrateLayersServiceUrl();
    try {
      this.inProgress.set(true);

      const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tidAccessToken()}` },
      });

      if (!response.ok) {
        throw new Error(`Failed to migrate customer layers: ${response.statusText}`);
      }

      alert('Customer layers migration completed successfully.');
    } catch (error) {
      alert('Failed to migrate customer layers. Check console for details.');
      console.error('Error migrating customer layers:', error);
    } finally {
      this.inProgress.set(false);
    }
  }

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  open() {
    this.dialog().nativeElement.showModal();
  }
}
