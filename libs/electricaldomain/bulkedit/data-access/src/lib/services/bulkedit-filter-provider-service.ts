import { inject, Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { BehaviorSubject, Subscription } from 'rxjs';
import { BulkEditFilter } from '../+state/bulkedit.models';
import { BulkEditFacade } from '../..';

@Injectable({
  providedIn: 'root',
})

/**
 * This service is responsible for requesting and receiving the filter for the bulk edit operation when the 'waitForFilter' query parameter is set to true.
 * It uses the WebViewService to send a message to request the filter and listens for incoming messages to receive the filter data.
 * The received filter is then stored in a BehaviorSubject, which components can subscribe to in order to get the latest filter.
 * Potential Improvement: Replace the filter$ with a Signal.
 */
export class BulkEditFilterProviderService {
  private webViewSubscription: Subscription | undefined;
  private webViewService = inject(WebViewService);
  private readonly route = inject(ActivatedRoute);
  private bulkEditFacade = inject(BulkEditFacade);

  shouldWaitForFilter: boolean = false;

  private filterBehaviorSubject = new BehaviorSubject<BulkEditFilter | undefined>(undefined);
  public filter$ = this.filterBehaviorSubject.asObservable();

  /**
   * In the constructor, we check if the 'waitForFilter' query parameter is set to true. If it is, we set the waitForFilter flag to true, call the bulkEditFacade to indicate that we are waiting for the filter, and subscribe to the filter provider to listen for incoming filter data.
   * If the 'waitForFilter' query parameter is not set or is false, the service will not wait for a filter and the requestFilter method will not send a message or subscribe to incoming messages.
   * This allows for flexibility in how the bulk edit feature can be used, depending on whether a filter needs to be provided by an external source or not.
   */
  constructor() {
    this.route.queryParams.subscribe((params) => {
      this.shouldWaitForFilter = params['waitForFilter'] === 'true';
    });
  }

  /**
   * Method to request the filter from the provider.
   * @param discriminator An optional discriminator can be passed to request a specific filter, this can be used when there are multiple filters that can be provided and the provider needs to know which one to send back. If not needed, it can be ignored and the provider will send back the default filter.
   * @returns
   */
  requestFilter(discriminator: string) {
    if (!this.shouldWaitForFilter) {
      return;
    }
    // Reset the behavior subject for a new session(this.navigationService.shouldLoadFresh() in bulkedit-protectivedevice.component.ts signifies a new session)
    this.filterBehaviorSubject.next(undefined);
    this.bulkEditFacade.waitForFilter();
    this.subscribeToFilterProvider();
    this.webViewService.postMessage({ type: 'getfilter', data: discriminator });
  }

  /**
   * Method to get the filter from the calling application.
   * @returns
   */
  subscribeToFilterProvider() {
    if (!this.shouldWaitForFilter) {
      return;
    }
    this.webViewSubscription?.unsubscribe();
    this.webViewSubscription = this.webViewService.webViewMessage.subscribe((message) => {
      if (message.type.toLowerCase() !== 'providefilter') {
        return;
      }
      this.bulkEditFacade.waitForFilterCompleted();
      this.filterBehaviorSubject.next(message.data);
    });
  }
}
