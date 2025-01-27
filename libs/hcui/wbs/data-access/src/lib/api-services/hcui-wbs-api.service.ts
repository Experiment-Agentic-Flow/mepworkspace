import { Injectable, OnDestroy, Signal } from '@angular/core';
import { HcuiWbsApi } from '../../../../api/src';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class HcuiWbsApiService implements HcuiWbsApi, OnDestroy {
  alive = true;
  readonly wbsNodesList$: Observable<WbsNode[]>;
  readonly customerForestId$: Observable<string>;
  readonly allWbsNodesList$: Observable<WbsNode[]>;
  readonly selectedNodesExtended: Signal<WbsNodeExtended[]>;

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.customerForestId$ = this.wbsFacade.customerForestId$;
    this.selectedNodesExtended = toSignal(this.wbsFacade.selectedNodesExtended$);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
