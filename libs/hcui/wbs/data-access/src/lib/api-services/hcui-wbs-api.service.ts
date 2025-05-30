import { Injectable, OnDestroy, Signal } from '@angular/core';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Observable, switchMap, takeWhile } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApi } from '../../../../api/src';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { Region } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class HcuiWbsApiService implements HcuiWbsApi, OnDestroy {
  alive = true;
  readonly wbsNodesList$: Observable<WbsNode[]>;
  readonly wbsNodesList: Signal<WbsNode[]>;
  readonly customerForestId$: Observable<string>;
  readonly allWbsNodesList$: Observable<WbsNode[]>;
  readonly selectedTags: Signal<WbsNodeExtended[]>;
  readonly suggestedTags: Signal<WbsNodeExtended[]>;
  readonly isForestTreeDataLoaded: (forestId: string, treeIds: string[]) => boolean = (forestId, treeIds) =>
    this.wbsFacade.isForestTreeDataLoaded(forestId, treeIds);
  readonly estimateWbsReferenceTrees$: Observable<WbsReferenceData[]>;
  readonly getRegionalWbsReferenceData: (region: Region) => Observable<WbsReferenceData[]> = (region) =>
    this.wbsFacade.getRegionalWbsReferenceData(region);
  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.wbsNodesList = this.wbsFacade.wbsNodes;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.customerForestId$ = this.wbsFacade.customerForestId$;
    this.selectedTags = this.wbsFacade.selectedTags;
    this.suggestedTags = this.wbsFacade.suggestedTags;
  }

  setSelectedTags(wbsNodesExtended: WbsNodeExtended[]) {
    this.wbsFacade.setSelectedTags(wbsNodesExtended);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
