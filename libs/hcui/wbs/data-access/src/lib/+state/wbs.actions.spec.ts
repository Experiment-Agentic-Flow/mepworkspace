import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as fromWbs from './wbs.actions';
import { Tier, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsEstimateFilter } from '../models/wbsEstimateFilter';

describe('Wbs Actions', () => {
  it('should return checkforCustomerWbsForest action', () => {
    expect(fromWbs.checkForCustomerWbsForest({ referenceTreeIdNameList: [{ treeId: '', treeName: '' }] }).type).toBe(
      '[Wbs] Check For Customer Wbs Forest'
    );
  });

  it('should return createCustomerWbsForest action', () => {
    expect(
      fromWbs.createCustomerWbsForest({
        customerId: 'customerId123',
        referenceTreeIdNameList: [{ treeId: '', treeName: '' }],
      }).type
    ).toBe('[Wbs] Create Customer Wbs Forest');
  });

  it('should return createCustomerForestWbsSuccess action', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId',
    };
    expect(
      fromWbs.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse, additionalTreesToCreate: [] }).type
    ).toBe('[Wbs] Create Customer Wbs Forest Success');
  });

  it('should return loadWbsReferenceData action', () => {
    expect(fromWbs.loadWbsReferenceData().type).toBe('[Wbs] Load Reference Data');
  });

  it('should return loadReferenceDataSuccess action', () => {
    const referenceData: WbsReferenceData[] = <any>[];
    expect(fromWbs.loadWbsReferenceDataSuccess(referenceData).type).toBe('[Wbs] Load Reference Data Success');
  });

  it('should return wbsSetupError action', () => {
    expect(fromWbs.wbsSetupError({ message: 'Not Found', error: '404' }).type).toBe(
      '[Wbs] WorkBreakdownStructures Setup Error'
    );
  });

  it('should return wbsError action', () => {
    expect(fromWbs.wbsError().type).toBe('[Wbs] WorkBreakdownStructures Error');
  });

  it('should return loadNodes action', () => {
    expect(fromWbs.loadNodes({ treesInformation: [{ forestId: 'id', treeId: '123', deletedNodes: false }] }).type).toBe(
      '[Wbs] Load Nodes'
    );
  });

  it('should return loadNodesSuccess action', () => {
    expect(fromWbs.loadNodesSuccess({ payload: null }).type).toBe('[Wbs] Load Nodes Success');
  });

  it('should return loadNodesError action', () => {
    expect(fromWbs.loadNodesError().type).toBe('[Wbs] Load Nodes Error');
  });

  it('should return loadTagsForCategory action', () => {
    expect(fromWbs.loadTagsForCategory({ categoryInfo: { forestId: 'id', treeId: '123', deletedTags: false } }).type).toBe(
      '[Wbs] Load Tags For Category'
    );
  });

  it('should return loadNodesSuccess action', () => {
    expect(fromWbs.loadTagsForCategorySuccess({ tags: null }).type).toBe('[Wbs] Load Tags For Category Success');
  });

  it('should return loadNodesError action', () => {
    expect(fromWbs.loadTagsForCategoryError().type).toBe('[Wbs] Load Tags For Category Error');
  });

  it('should return createNode action', () => {
    expect(fromWbs.createNode({ node: null }).type).toBe('[Wbs] Create Node');
  });

  it('should return createNodeSuccess action', () => {
    expect(fromWbs.createNodeSuccess({ node: null }).type).toBe('[Wbs] Create Node Success');
  });

  it('should return setCustomerForest action', () => {
    expect(fromWbs.setCustomerForest({ forestId: '', referenceTreeIdNameList: [] }).type).toBe(
      '[Wbs] Set Customer Forest'
    );
  });

  it('should return createAdditionalTreesForForest action', () => {
    expect(
      fromWbs.createAdditionalTreesForForest({
        forestId: '',
        referenceTreeIdNameList: [{ treeId: '', treeName: '' }],
        customerId: 'test_customerId',
      }).type
    ).toBe('[Wbs] Create Additional Trees For Forest');
  });

  it('should return createAdditionalTreesForForestSuccess action', () => {
    expect(fromWbs.createAdditionalTreesForForestSuccess({ customerTrees: [<any>{}] }).type).toBe(
      '[Wbs] Create Additional Trees For Forest Success'
    );
  });

  it('should return createTree action', () => {
    expect(fromWbs.createTree({ forestId: '', treeId: '' }).type).toBe('[Wbs] Create Tree');
  });

  it('should return checkExistingCustomerTrees action', () => {
    expect(fromWbs.checkExistingCustomerTrees({ forestId: '', referenceTreeIdNameList: [] }).type).toBe(
      '[Wbs] Check Existing Customer Trees'
    );
  });

  it('should return setCustomerTrees action', () => {
    expect(fromWbs.setCustomerTrees({ customerTrees: [<any>{}] }).type).toBe('[Wbs] Set Customer Trees');
  });

  it('should return checkAdditionalTreesForForest action', () => {
    expect(fromWbs.checkAdditionalTreesForForest().type).toBe('[Wbs] Check Additional Trees For Forest');
  });

  it('should return additionalTreesForForestChecked action', () => {
    expect(fromWbs.additionalTreesForForestChecked().type).toBe('[Wbs] Additional Trees For Forest Checked');
  });

  it('should return checkAndCreateCustomerWbsForest action', () => {
    expect(fromWbs.checkAndCreateCustomerWbsForest({ customerId: '1234', referenceTreeIdNameList: [] }).type).toBe(
      '[Wbs] Check And Create Customer Wbs Forest'
    );
  });

  it('should return updateWbsForestAndTrees action', () => {
    expect(
      fromWbs.updateWbsForestAndTrees({ forestId: '1234_testId', additionalTreeIdNameList: [], existingTrees: [] }).type
    ).toBe('[Wbs] Update Wbs Forest And Trees');
  });

  it('should return bulkUpdateNodes action', () => {
    expect(fromWbs.bulkUpdateNodes({ nodes: [], forestId: 'forestId', treeId: 'testTree' }).type).toBe(
      '[Wbs] Bulk Update Nodes'
    );
  });

  it('should return bulkUpdateNodesSuccess action', () => {
    expect(fromWbs.bulkUpdateNodesSuccess({ nodes: [], defaultDeletedNodes: [], forestId: '', treeId: '' }).type).toBe(
      '[Wbs] Bulk Update Nodes Success'
    );
  });

  it('should return bulkUpdateDefaultNodes action', () => {
    expect(fromWbs.bulkUpdateDefaultNodes({ defaultDeletedNodes: [], forestId: '', treeId: '' }).type).toBe(
      '[Wbs] Bulk Update Default Nodes'
    );
  });

  it('should return bulkUpdateDefaultNodesSuccess action', () => {
    expect(fromWbs.bulkUpdateDefaultNodesSuccess({ nodes: [] }).type).toBe('[Wbs] Bulk Update Default Nodes Success');
  });

  it('should return noDefaultNodeToUpdate action', () => {
    expect(fromWbs.noDefaultNodeToUpdate().type).toBe('[Wbs] No Default Node To Update');
  });

  it('should return saveWbsForEstimate  action', () => {
    expect(
      fromWbs.saveWbsForEstimate({
        wbsEstimateFilter: <WbsEstimateFilter>{
          industry: DiscriminatorIndustry.Electrical,
          tier: Tier.Pro,
          region: 'US',
          customerForestId: 'customer_test',
          estimateId: 'test1'
        },
        estimate: <any>{
          id: 'test1',
          name: 'test estimate'
        }
      }).type
    ).toBe('[Wbs] Create Wbs for Estimate');
  });

  it('should return saveWbsForEstimateSuccess action', () => {
    expect(
      fromWbs.saveWbsForEstimateSuccess({
        wbsEstimateTrees: [
          <WorkBreakdownTree>{
            id: 'tree1',
            name: 'workbreakdown1'
          }
        ],
        estimate: <any>{
          id: 'test1',
          name: 'test estimate'
        }
      }).type
    ).toBe('[Wbs] Create Wbs for Estimate Success');
  });

  it('should return saveWbsForEstimateError action', () => {
    expect(
      fromWbs.saveWbsForEstimateError().type).toBe('[Wbs] Create Wbs for Estimate Error');
  });
});
