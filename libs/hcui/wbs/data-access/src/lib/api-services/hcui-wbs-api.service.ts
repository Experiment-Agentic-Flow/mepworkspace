import { Injectable, OnDestroy } from '@angular/core';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';

@Injectable({
  providedIn: 'root',
})
export class HcuiWbsApiService implements HcuiWbsApi, OnDestroy {
  alive = true;
  readonly wbsNodesList$: Observable<WbsNode[]>;

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
