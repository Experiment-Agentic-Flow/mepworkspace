import { Injectable, OnDestroy } from '@angular/core';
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

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.customerForestId$ = this.wbsFacade.customerForestId$;
  }

  sortTagsByNodeName(tags: WbsNode[]): void {
    const collapseWhitespace = (input: string): string => {
      return input.replace(/\s+/g, ' ').trim(); // search for all whitespace and replace with a single space
    };

    tags.sort((a, b) => {
      return collapseWhitespace(a.nodeName).toLowerCase()
        .toLowerCase()
        .localeCompare(collapseWhitespace(b.nodeName).toLowerCase(), undefined, { numeric: true, sensitivity: 'base' });
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
