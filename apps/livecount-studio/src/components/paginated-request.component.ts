import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { JsonTableComponent } from './json-table.component';
import { tidAccessToken } from '../utils/access';

@Component({
  imports: [FormsModule, JsonTableComponent],
  selector: 'lcs-paginated-request',
  template: `
    <div>
      <label>Page Index: <input type="number" [(ngModel)]="pageIndex" min="0" /></label>
      <label>Page Size: <input type="number" [(ngModel)]="pageSize" min="1" /></label>
      <button (click)="requestInitial()" [disabled]="reqInProgress()">Request by page index and size</button>
    </div>

    @if (lastRequestedPage(); as lastRequested) {
      <em>{{ lastRequested }}</em>
      <br />
    }
    <span>Total Items: {{ totalItems() }}</span>

    <div>
      @if (selfHref(); as href) {
        <button (click)="requestSelf()" [disabled]="reqInProgress()" [title]="href">Request Self</button>
      }
      @if (firstHref(); as href) {
        <button (click)="requestFirst()" [disabled]="reqInProgress()" [title]="href">Request First</button>
      }
      @if (prevHref(); as href) {
        <button (click)="requestPrev()" [disabled]="reqInProgress()" [title]="href">Request Previous</button>
      }
      @if (nextHref(); as href) {
        <button (click)="requestNext()" [disabled]="reqInProgress()" [title]="href">Request Next</button>
      }
      @if (lastHref(); as href) {
        <button (click)="requestLast()" [disabled]="reqInProgress()" [title]="href">Request Last</button>
      }
    </div>

    @if (items(); as items) {
      <lcs-json-table [json]="items" [class.loading]="reqInProgress()" />
    }
  `,
  styles: `
    button,
    input {
      margin: 4px;
    }

    .loading {
      opacity: 0.5;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatedRequestComponent {
  readonly initialRequest =
    input.required<(page: { index: number; size: number }) => Promise<OffsetBasedPaginationResponse>>();

  protected readonly pageIndex = model(0);
  protected readonly pageSize = model(25);

  private readonly response = signal<OffsetBasedPaginationResponse | undefined>(undefined);
  protected readonly items = computed(() => this.response()?.items);
  protected readonly totalItems = computed(() => this.response()?.totalItems);

  protected readonly selfHref = computed(() => this.response()?.links?.self.href);
  protected readonly firstHref = computed(() => this.response()?.links?.first.href);
  protected readonly nextHref = computed(() => this.response()?.links?.next?.href);
  protected readonly prevHref = computed(() => this.response()?.links?.prev?.href);
  protected readonly lastHref = computed(() => this.response()?.links?.last?.href);

  protected readonly lastRequestedPage = signal<string | undefined>(undefined);
  protected readonly reqInProgress = signal(false);

  requestInitial() {
    const page = { index: this.pageIndex(), size: this.pageSize() };
    this.initialRequest()(page)
      .then((response) => {
        this.response.set(response);
      })
      .catch((error) => {
        alert('Error fetching data: ' + error);
      })
      .finally(() => {
        this.reqInProgress.set(false);
      });
    this.reqInProgress.set(true);
    this.lastRequestedPage.set(`Requested by index ${page.index} and size ${page.size}`);
  }

  requestSelf() {
    this.requestPage(this.selfHref());
  }

  requestFirst() {
    this.requestPage(this.firstHref());
  }

  requestPrev() {
    this.requestPage(this.prevHref());
  }

  requestNext() {
    this.requestPage(this.nextHref());
  }

  requestLast() {
    this.requestPage(this.lastHref());
  }

  private requestPage(href: string | undefined) {
    if (!href) {
      alert('No href provided for page request');
      return;
    }

    fetch(href, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    })
      .then((response) => response.json())
      .then((data: OffsetBasedPaginationResponse) => {
        this.response.set(data);
      })
      .catch((error) => {
        alert('Error fetching paginated data:' + error);
      })
      .finally(() => {
        this.reqInProgress.set(false);
      });
    this.reqInProgress.set(true);
    this.lastRequestedPage.set(`Requested ${href}`);
  }
}

type OffsetBasedPaginationResponse<T extends Record<string, any> = Record<string, any>> = {
  items: T[];
  totalItems: number;
  links?: {
    self: { href: string };
    first: { href: string };
    next?: { href: string };
    prev?: { href: string };
    last?: { href: string };
  };
};
