import { Injectable } from '@angular/core';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode, WbsNodeExtended, WbsTreeFilter } from '@hcworkspace/hcui/wbs/model';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, filter, map, take } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import * as WbsActions from './wbs.actions';
import { WbsPartialState } from './wbs.reducer';
import { wbsQuery } from './wbs.selectors';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsRegion } from '../models/wbsRegion';
import * as cloneDeep from 'lodash/cloneDeep';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class WbsFacade {
  additionalTreesToCreate$ = this.store.select(wbsQuery.getAdditionalTreesToCreate);
  allWbsReferenceData$ = this.store.select(wbsQuery.getAllWbsReferenceData);
  customerForestId$ = this.store.select(wbsQuery.getForestId);
  wbsNodes$ = this.store.select(wbsQuery.getFilteredActiveNodes);
  deletedWbsNodes$ = this.store.select(wbsQuery.getDeletedNodes);
  isWbsUpdateInProgress$ = this.store.select(wbsQuery.getIsWbsUpdateInProgress);
  lastCreatedNode$ = this.store.select(wbsQuery.getLastCreatedNode);
  nodesLoaded$ = this.store.select(wbsQuery.getNodesLoaded);
  defaultNodeCopies$ = this.store.select(wbsQuery.getDefaultNodeCopies);
  selectedNodesExtended$ = this.store.select(wbsQuery.getSelectedNodesExtended);
  selectedCategory$ = this.store.select(wbsQuery.getSelectedCategory);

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

  constructor(private actions$: Actions, private store: Store<WbsPartialState>) {}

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
    return this.store.select(wbsQuery.getWbsByRegion,{ region: region });
  }

  getRegionalWbsReferenceDataByTierAndIndustry(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]> {
    return this.store.select(wbsQuery.getWbsByIndustryRegionTier, wbsTreeFilter);
  }

  getTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]> {
    return this.store.select(wbsQuery.getTreeIdColors, { treeIds: treeIds });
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

  setSelectedCategory(selectedCategory: {
    id: string;
    name: string;
    treeName: string;
    forestId: string;
    industry: DiscriminatorIndustry;
  }) {
    this.store.dispatch(WbsActions.categorySelected({ category: selectedCategory }));
  }

  //this should be removed as part of HON-25945 ticket
  getCompanyCategories(region: WbsRegion, tier: Tier, companyIndustries: DiscriminatorIndustry[] = []): Observable<WbsTreeResponse[]> {
    return combineLatest([
      this.store.select(wbsQuery.getAllWbsReferenceData),
      this.store.select(wbsQuery.getCustomerTrees),
    ]).pipe(
      map(([wbsReferenceData, customerTrees]) => {
        const referenceCategories = wbsReferenceData.filter(item => item.region === region && item.tier === tier && companyIndustries.some((industry) => industry === item.industry));
        let companyCategories: WbsTreeResponse[] = [];

        referenceCategories.forEach((refCategory) => {
          const customerTree = customerTrees.find((item) => item.id === refCategory.treeId);
          const companyCategoryToDisplay: WbsTreeResponse = cloneDeep(customerTree);
          companyCategoryToDisplay.industry = refCategory.industry as DiscriminatorIndustry;
          companyCategoryToDisplay.region = refCategory.region as Region;

          companyCategories.push(companyCategoryToDisplay);
        });
        return companyCategories;
      })
    );
  }

  //the customer trees are searched in the wbsReferenceData list and the region and industry are mapped to be displayed in the company-wbs grid
  getCompanyCategoriesWithoutTier(region: WbsRegion, companyIndustries: DiscriminatorIndustry[] = []): Observable<WbsTreeResponse[]> {
    return combineLatest([
      this.store.select(wbsQuery.getAllWbsReferenceData),
      this.store.select(wbsQuery.getCustomerTrees),
    ]).pipe(
      map(([wbsReferenceData, customerTrees]) => {
        const referenceCategories = wbsReferenceData.filter(item => item.region === region && companyIndustries.some((industry) => industry === item.industry));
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
