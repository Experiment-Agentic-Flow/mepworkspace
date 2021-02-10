import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as fromWbs from './wbs.actions';

describe('Wbs Actions', () => {
  it('should return checkforCustomerWbsForest action', () => {
    expect(fromWbs.checkforCustomerWbsForest({ referenceTreeId: '' }).type).toBe('[Wbs] Check for Customer Wbs Forest');
  });

  it('should return createCustomerWbsForest action', () => {
    expect(fromWbs.createCustomerWbsForest({ customerId: 'customerId123', referenceTreeId: '' }).type).toBe(
      '[Wbs] Create Customer Wbs Forest'
    );
  });

  it('should return createCustomerForestWbsSuccess action', () => {
    const treeResponse: WbsTreeResponse = <any>{
      forestId: 'testForestId',
    };
    expect(fromWbs.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse }).type).toBe(
      '[Wbs] Create Customer Wbs Forest Success'
    );
  });

  it('should return loadWbsReferenceData action', () => {
    expect(fromWbs.loadWbsReferenceData().type).toBe('[Wbs] Load Reference Data');
  });

  it('should return loadReferenceDataSuccess action', () => {
    const referenceData: WbsReferenceData[] = <any>[];
    expect(fromWbs.loadWbsReferenceDataSuccess(referenceData).type).toBe('[Wbs] Load Reference Data Success');
  });

  it('should return wbsSetupError action', () => {
    expect(fromWbs.wbsSetupError({ message: 'Not Found', error: '404' }).type).toBe('[Wbs] WorkBreakdownStructures Setup Error');
  });

  it('should return wbsError action', () => {
    expect(fromWbs.wbsError().type).toBe('[Wbs] WorkBreakdownStructures Error');
  });

  it('should return loadNodes action', () => {
    expect(fromWbs.loadNodes({ forestId: 'id', treeId: '123' }).type).toBe('[Wbs] Load Nodes');
  });

  it('should return loadNodesSuccess action', () => {
    expect(fromWbs.loadNodesSuccess({ payload: null }).type).toBe('[Wbs] Load Nodes Success');
  });

  it('should return prepareNodeCreation action', () => {
    expect(fromWbs.prepareNodeCreation({ nodeName: 'name' }).type).toBe('[Wbs] Prepare Node Creation');
  });

  it('should return createNode action', () => {
    expect(fromWbs.createNode({ node: null }).type).toBe('[Wbs] Create Node');
  });

  it('should return createNodeSuccess action', () => {
    expect(fromWbs.createNodeSuccess({ node: null }).type).toBe('[Wbs] Create Node Success');
  });
});
