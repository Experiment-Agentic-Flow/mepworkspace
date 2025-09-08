import { Injectable, OnDestroy, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { map, Observable } from 'rxjs';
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
  readonly createNodeSuccess: Signal<boolean>;
  readonly lastCreatedNode: Signal<WbsNode>;
  readonly nodesLoaded$: Observable<boolean>;
  readonly createNodeSuccess$: Observable<void>;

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
    this.createNodeSuccess = toSignal(this.wbsFacade.createNodeSuccess$.pipe(map(() => true)), { initialValue: false });
    this.lastCreatedNode = toSignal(this.wbsFacade.lastCreatedNode$);
    this.nodesLoaded$ = this.wbsFacade.nodesLoaded$;
    this.createNodeSuccess$ = this.wbsFacade.createNodeSuccess$;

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
