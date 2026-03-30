import { ChangeDetectionStrategy, Component, computed, ElementRef, signal, viewChild } from '@angular/core';
import { mepClaims, tidAccessToken, tidIdToken } from '../utils/access';
import { FormsModule } from '@angular/forms';
import { storedSignal } from '../utils/stored-signal';
import { patternServiceUrl, patternServiceUrls } from '../utils/studio-env';

@Component({
  selector: 'lcs-customer-data',
  imports: [FormsModule],
  template: `
    <dialog #dialog closedBy="any">
      <h1>CUSTOMER DATA DELETION</h1>

      <label>Customer ID: <input type="text" placeholder="Customer ID" [(ngModel)]="customerId" /></label>

      <hr />
      <select [(ngModel)]="patternUrl">
        @for (url of patternUrls; track url) {
          <option [value]="url">{{ url }}</option>
        }
      </select>
      <button (click)="deletePatternData()" [disabled]="inProgress()">DELETE {{ patternServiceDeleteUrl() }}</button>
    </dialog>
  `,
  styles: `
    dialog {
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

  protected readonly patternUrls = patternServiceUrls;
  protected readonly patternUrl = patternServiceUrl;
  protected readonly patternServiceDeleteUrl = computed(
    () => `${this.patternUrl()}/customer-data/${this.customerId()}`
  );

  protected readonly inProgress = signal(false);

  protected async deletePatternData() {
    const url = this.patternServiceDeleteUrl();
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
