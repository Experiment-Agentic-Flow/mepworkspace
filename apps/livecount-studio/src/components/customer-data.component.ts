import { ChangeDetectionStrategy, Component, computed, ElementRef, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mepClaims, tidAccessToken } from '../utils/access';
import { storedSignal } from '../utils/stored-signal';
import { deleteServiceRootUrl, deleteServiceRootUrls } from '../utils/studio-env';

@Component({
  selector: 'lcs-customer-data',
  imports: [FormsModule],
  template: `
    <dialog #dialog closedBy="any">
      <h1>CUSTOMER DATA DELETION</h1>

      <label>Customer ID: <input type="text" placeholder="Customer ID" [(ngModel)]="customerId" /></label>

      <hr />
      <select [(ngModel)]="deleteServiceRootUrl">
        @for (url of deleteServiceRootUrls; track url) {
          <option [value]="url">{{ url }}</option>
        }
      </select>
      <button (click)="deleteCustomerData()" [disabled]="inProgress()">DELETE {{ deleteServiceUrl() }}</button>
    </dialog>
  `,
  styles: `
    dialog {
      select {
        margin-right: 10px;
      }

      button {
        padding: 10px;
        font-weight: bolder;

        &:not(:disabled) {
          color: white;
          background-color: rgb(190, 0, 0);
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerDataComponent {
  readonly isCustomerDataAdmin = computed(() => mepClaims()?.role?.includes('xs-admin-offboarding'));

  protected readonly customerId = storedSignal('customerId', '');

  protected readonly deleteServiceRootUrls = deleteServiceRootUrls;
  protected readonly deleteServiceRootUrl = deleteServiceRootUrl;
  protected readonly deleteServiceUrl = computed(
    () => `${this.deleteServiceRootUrl()}/customer-data/${this.customerId()}`
  );

  protected readonly inProgress = signal(false);

  protected async deleteCustomerData() {
    const url = this.deleteServiceUrl();
    try {
      this.inProgress.set(true);

      const response = await fetch(url, { method: 'DELETE', headers: { Authorization: `Bearer ${tidAccessToken()}` } });
      alert(`HTTP DELETE ${url} responded with ${response.status}. Check console for details.`);

      let body: string;
      try {
        body = await response.json();
      } catch {
        body = await response.text();
      }
      console.log(`Deleted data for customer ${this.customerId()} from ${url}.`, body);
    } catch (error) {
      alert(`Failed to delete customer data. Check console for details.`);
      console.error(`Error deleting data for customer ${this.customerId()} from ${url}.`, error);
    } finally {
      this.inProgress.set(false);
    }
  }

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  open() {
    this.dialog().nativeElement.showModal();
  }
}
