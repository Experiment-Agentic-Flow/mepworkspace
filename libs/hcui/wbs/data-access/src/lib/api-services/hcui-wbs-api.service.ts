import { Injectable, OnDestroy, signal, WritableSignal } from '@angular/core';
import { HcuiWbsApi } from '../../../../api/src';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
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
  isCreateWbsTagPopupVisible: WritableSignal<boolean>;

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.customerForestId$ = this.wbsFacade.customerForestId$;
    this.isCreateWbsTagPopupVisible = signal(false);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
