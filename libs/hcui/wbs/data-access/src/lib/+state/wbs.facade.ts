import { Injectable, signal, WritableSignal } from '@angular/core';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode, WbsNodeExtended, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, filter, map } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsPartialState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsRegion } from '../models/wbsRegion';
import { cloneDeep } from 'lodash';
import { Actions, ofType } from '@ngrx/effects';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class WbsFacade {
  additionalTreesToCreate$ = this.store.select(wbsQuery.getAdditionalTreesToCreate);
  allWbsReferenceData$ = this.store.select(wbsQuery.getAllWbsReferenceData);
  customerForestId$ = this.store.select(wbsQuery.getForestId);
  wbsNodes$ = this.store.select(wbsQuery.getFilteredActiveNodes);
  wbsNodes = toSignal(this.wbsNodes$);
  deletedWbsNodes$ = this.store.select(wbsQuery.getDeletedNodes);
  isWbsUpdateInProgress$ = this.store.select(wbsQuery.getIsWbsUpdateInProgress);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);
  nodesLoaded$ = this.store.select(wbsQuery.getNodesLoaded);
  defaultNodeCopies$ = this.store.select(wbsQuery.getDefaultNodeCopies);
  selectedNodesExtended$ = this.store.select(wbsQuery.getSelectedNodesExtended);
  selectedTagsForMultipleDuplicate = this.store.selectSignal(wbsQuery.getSelectedTagsForMultipleDuplicate);
  selectedCategory$ = this.store.select(wbsQuery.getSelectedCategory);
  allWbsNodes$ = this.store.select(wbsQuery.getAllWbsNodes);
  isCreateWbsTagPopupVisible: WritableSignal<boolean> = signal(false);
  categoryWbsTagId: WritableSignal<string> = signal('');
  createNodeSuccess$: Observable<void>;
  customerForestId =  this.store.selectSignal(wbsQuery.getForestId);

  tagCreatedSuccess$ = this.actions$.pipe(
    ofType(WbsActions.bulkUpdateNodesSuccess),
    filter((action) => !!action.nodes[0] && action.nodes[0].deleted == false),
    map((action) => action.nodes[0])
  );

  tagCreatedFailure$ = this.actions$.pipe(
    ofType(WbsActions.bulkUpdateNodesFailure),
    filter((action) => !!action.nodes[0] && action.nodes[0].deleted == false),
    map((action) => action.nodes[0])
  );

  tagDeletedSuccess$ = this.actions$.pipe(
    ofType(WbsActions.bulkUpdateNodesSuccess),
    filter((action) => !!action.nodes[0] && action.nodes[0].deleted == true),
    map((action) => action.nodes[0])
  );

  tagDeletedFailure$ = this.actions$.pipe(
    ofType(WbsActions.bulkUpdateNodesFailure),
    filter((action) => !!action.nodes[0] && action.nodes[0].deleted == true),
    map((action) => action.nodes[0])
  );

  constructor(
    private actions$: Actions,
    private store: Store<WbsPartialState>
  ) {
    this.createNodeSuccess$ = this.actions$.pipe(ofType(WbsActions.createNodeSuccess));
  }

  bulkUpdateNodes(wbsNodes: WbsNode[], forestId: string, treeId: string) {
    this.store.dispatch(WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: forestId, treeId: treeId }));
  }

  getWbsReferenceData(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData> {
    return this.store.select(wbsQuery.getWbsReferenceDataTree, {
      region: wbsTreeFilter.region,
      industry: wbsTreeFilter.industry,
      tier: wbsTreeFilter.tier,
      treeName: wbsTreeFilter.treeName,
    });
  }

  getRegionalWbsReferenceDataByTier(region: Region, tier: Tier): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByRegionTier, {
      region: region,
      tier: tier,
    });
  }

  getRegionalWbsReferenceData(region: Region): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByRegion, { region: region });
  }

  getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByIndustryRegionTier, wbsTreeFilter);
  }

  loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]) {
    this.store.dispatch(WbsActions.loadNodes({ treesInformation: treesInformation }));
  }

  createNode(wbsNode: WbsNode) {
    this.store.dispatch(WbsActions.createNode({ node: wbsNode }));
  }

  setSelectedNodesExtended(wbsNodesExtended: WbsNodeExtended[]) {
    this.store.dispatch(WbsActions.setSelectedNodesExtended({ wbsNodesExtended: wbsNodesExtended }));
  }

  setSelectedTagsForMultipleDuplicate(wbsNodesExtended: WbsNodeExtended[]) {
    this.store.dispatch(WbsActions.setSelectedTagsForMultipleDuplicate({ wbsNodesExtended: wbsNodesExtended }));
  }

  setSelectedCategory(selectedCategory: {
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: DiscriminatorIndustry;
  }) {
    this.store.dispatch(WbsActions.categorySelected({ category: selectedCategory }));
  }

  //the customer trees are searched in the wbsReferenceData list and the region and industry are mapped to be displayed in the company-wbs grid
  getCompanyCategoriesWithoutTier(
    region: WbsRegion,
    companyIndustries: DiscriminatorIndustry[] = []
  ): Observable<WbsTreeResponse[]> {
    return combineLatest([
      this.store.select(wbsQuery.getAllWbsReferenceData),
      this.store.select(wbsQuery.getCustomerTrees),
    ]).pipe(
      map(([wbsReferenceData, customerTrees]) => {
        const referenceCategories = wbsReferenceData.filter(
          (item) => item.region === region && companyIndustries.some((industry) => industry === item.industry)
        );
        let companyCategories: WbsTreeResponse[] = [];

        customerTrees.forEach((customerTree) => {
          const refCategory: WbsReferenceData = referenceCategories.find((item) => item.treeId === customerTree.id);
          if (refCategory) {
            const companyCategoryToDisplay: WbsTreeResponse = cloneDeep(customerTree);
            companyCategoryToDisplay.industry = refCategory.industry as DiscriminatorIndustry;
            companyCategoryToDisplay.region = refCategory.region as Region;

            companyCategories.push(companyCategoryToDisplay);
          }
        });
        return companyCategories;
      })
    );
  }
}
