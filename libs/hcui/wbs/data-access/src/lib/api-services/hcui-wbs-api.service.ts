import { Injectable, OnDestroy, Signal } from '@angular/core';
import { HcuiWbsApi } from '../../../../api/src';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';

@Injectable({
  providedIn: 'root',
})
export class HcuiWbsApiService implements HcuiWbsApi, OnDestroy {
  alive = true;
  readonly wbsNodesList$: Observable<WbsNode[]>;
  readonly customerForestId$: Observable<string>;
  readonly allWbsNodesList$: Observable<WbsNode[]>;
  readonly selectedTagsForMultipleDuplicate: Signal<WbsNodeExtended[]>;

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.customerForestId$ = this.wbsFacade.customerForestId$;
    this.selectedTagsForMultipleDuplicate = this.wbsFacade.selectedTagsForMultipleDuplicate;
  }

  setSelectedTagsForMultipleDuplicate(wbsNodesExtended: WbsNodeExtended[]) {
    this.wbsFacade.setSelectedTagsForMultipleDuplicate(wbsNodesExtended);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
