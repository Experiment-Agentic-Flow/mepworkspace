import { inject, Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { BehaviorSubject, Subscription } from 'rxjs';
import { BulkEditExtraInfo } from '../+state/bulkedit.models';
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
export class BulkEditExtraInfoProviderService {
  private webViewSubscription: Subscription | undefined;
  private webViewService = inject(WebViewService);
  private readonly route = inject(ActivatedRoute);
  private bulkEditFacade = inject(BulkEditFacade);

  shouldWaitForFilter: boolean = false;

  private extraInfoBehaviorSubject = new BehaviorSubject<BulkEditExtraInfo | undefined>(undefined);
  public extraInfo$ = this.extraInfoBehaviorSubject.asObservable();

  /**
   * In the constructor, we check if the 'waitForExtraInfo' query parameter is set to true. If it is, we set the waitForExtraInfo flag to true, call the bulkEditFacade to indicate that we are waiting for the extra info, and subscribe to the extra info provider to listen for incoming extra info data.
   * If the 'waitForExtraInfo' query parameter is not set or is false, the service will not wait for extra info and the requestExtraInfo method will not send a message or subscribe to incoming messages.
   * This allows for flexibility in how the bulk edit feature can be used, depending on whether extra info needs to be provided by an external source or not.
  */
  constructor() {
    this.route.queryParams.subscribe((params) => {
      if (params['waitForExtraInfo'] === 'true') {
        this.shouldWaitForFilter = true;
        this.bulkEditFacade.waitForExtraInfo();
        this.subscribeToExtraInfoProvider();
      } else {
        this.shouldWaitForFilter = false; // Refresh the flag in case the query params change
      }
    });    
  }

  /**
   * Method to request the extra info from the provider. 
   * @param discriminator An optional discriminator can be passed to request specific extra info, this can be used when there are multiple extra info that can be provided and the provider needs to know which one to send back. If not needed, it can be ignored and the provider will send back the default extra info.
   * @returns 
   */
  requestExtraInfo(discriminator: string) {
    if(!this.shouldWaitForFilter) { return; }
    this.bulkEditFacade.waitForExtraInfo();
    this.webViewService.postMessage({ type: 'getextrainfo', data: discriminator });
  }

  /**
   * Method to get the extra info from the calling application.
   * @returns 
   */
  subscribeToExtraInfoProvider() {
    if(!this.shouldWaitForFilter) { return; }
    this.webViewSubscription?.unsubscribe();
    this.webViewSubscription = this.webViewService.webViewMessage.subscribe((message) => {
      if (message.type.toLowerCase() !== 'provideextrainfo') {
        return;
      }
      console.log('Received extra info:', JSON.stringify(message.data));
      const extraInfo = message.data["extraInfo"] as BulkEditExtraInfo;
      this.bulkEditFacade.updateExtraInfo(extraInfo);
      this.bulkEditFacade.waitForExtraInfoCompleted();
    });
  }
}
