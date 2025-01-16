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

    const mappedTags = new Map<string, string>();

    tags.forEach((tag) => {
      // tags with empty string are allowed to be added in dictionary
      if (tag.nodeName !== null && tag.nodeName !== undefined && !mappedTags.has(tag.nodeName)) {
        mappedTags.set(tag.nodeName, collapseWhitespace(tag.nodeName));
      }
    });

    tags.sort((a, b) => {
      if (a.nodeName === null || a.nodeName === undefined) {
        return 1;
      }

      if (b.nodeName === null || b.nodeName === undefined) {
        return -1;
      }

      return mappedTags
        .get(a.nodeName)
        .toLowerCase()
        .localeCompare(mappedTags.get(b.nodeName).toLowerCase(), undefined, { numeric: true, sensitivity: 'base' });
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
