import { Injectable, OnDestroy, Signal } from '@angular/core';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Observable } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApi } from '../../../../api/src';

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
  readonly nodesLoaded$: Observable<boolean>;

  readonly isForestTreeDataLoaded: (forestId: string, treeIds: string[]) => boolean = (forestId, treeIds) =>
    this.wbsFacade.isForestTreeDataLoaded(forestId, treeIds);

  constructor(private wbsFacade: WbsFacade) {
    this.wbsNodesList$ = this.wbsFacade.wbsNodes$;
    this.wbsNodesList = this.wbsFacade.wbsNodes;
    this.allWbsNodesList$ = this.wbsFacade.allWbsNodes$;
    this.customerForestId$ = this.wbsFacade.customerForestId$;
    this.selectedTags = this.wbsFacade.selectedTags;
    this.suggestedTags = this.wbsFacade.suggestedTags;
    this.nodesLoaded$ = this.wbsFacade.nodesLoaded$;

  }

  setSelectedTags(wbsNodesExtended: WbsNodeExtended[]) {
    this.wbsFacade.setSelectedTags(wbsNodesExtended);
  }

   loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.wbsFacade.loadNodes(treesInformation);
  }


  ngOnDestroy() {
    this.alive = false;
  }
}
