import { inject, Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { BehaviorSubject, Subscription } from 'rxjs';
import { BulkEditFilter } from '../+state/bulkedit.models';
import { BulkEditFacade } from '../..';

@Injectable({
  providedIn: 'root',
})
export class BulkEditFilterProviderService {
  private webViewSubscription: Subscription | undefined;
  private webViewService = inject(WebViewService);
  private readonly route = inject(ActivatedRoute);
  private bulkEditFacade = inject(BulkEditFacade);

  private waitForFilter: boolean = false;

  private filterBehaviorSubject = new BehaviorSubject<BulkEditFilter | undefined>(undefined);
  public filter$ = this.filterBehaviorSubject.asObservable();

  constructor() {
    this.route.queryParams.subscribe((params) => {
      if (params['waitForFilter'] === 'true') {
        this.waitForFilter = true;
        this.bulkEditFacade.waitForFilter();
        this.subscribeToFilterProvider();
      }
    });    
  }

  requestFilter(discriminator?: string) {
    if(!this.waitForFilter) { return; }
    this.bulkEditFacade.waitForFilter();
    this.webViewService.postMessage({ type: 'getfilter', data: discriminator });
  }

  subscribeToFilterProvider() {
    if(!this.waitForFilter) { return; }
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
