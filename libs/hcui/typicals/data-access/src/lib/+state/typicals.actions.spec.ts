import { TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/typicals/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as TypicalsActions from './typicals.actions';

describe('Typicals Actions', () => {
  it('should create an action to create a typical', () => {
    const typicalData = { estimateId: '111', name: 'typi' };
    const action = TypicalsActions.createTypical({ typicalData });

    expect(action.type).toBe('[Typicals] Create Typical');
    expect(action.typicalData).toBeDefined();
    expect(action.typicalData.estimateId).toEqual('111');
    expect(action.typicalData.name).toEqual('typi');
  });

  it('should create an action to signal successful creation of a typical', () => {
    const response = true;
    const action = TypicalsActions.createTypicalSuccess({ response });

    expect(action.type).toBe('[Typicals] Create Typical Success');
    expect(action.response).toBe(true);
  });

  it('should create an action to reset typical', () => {
    const action = TypicalsActions.resetTypical();

    expect(action.type).toBe('[Typicals] Reset Typical');
  });

  it('should create an action to check if a typical exists', () => {
    const typicalData = { estimateId: '111', name: 'room1' };
    const action = TypicalsActions.checkIsExistingTypical({ typicalData });

    expect(action.type).toBe('[Typicals] Check Is Existing Typical');
  });

  it('should create an action to signal if a typical exists or not', () => {
    const action = TypicalsActions.isExistingTypical({ typicalItemExists: true });

    expect(action.type).toBe('[Typicals] Is Existing Typical');
  });

  it('should create an action to edit a typical with a valid deletedLineItemIdsWithLinkedAnnotations', () => {
    const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
    const deletedLineItemIdsWithLinkedAnnotations = ['1', '2', '3'];
    const annotationGroupIdsToDelete = ['g1', 'g2'];
    const estimateId = 'est-001';
    const action = TypicalsActions.editTypical({
      typicalData,
      deletedLineItemIdsWithLinkedAnnotations,
      annotationGroupIdsToDelete,
      estimateId,
    });

    expect(action.type).toBe('[Typicals] Edit Typical');
    expect(action.typicalData).toBeDefined();
    expect(action.typicalData.typicalHeaderId).toEqual('111');
    expect(action.typicalData.typicalHeaderName).toEqual('typi');
    expect(action.deletedLineItemIdsWithLinkedAnnotations).toBeDefined();
    expect(action.deletedLineItemIdsWithLinkedAnnotations).toEqual(['1', '2', '3']);
    expect(action.annotationGroupIdsToDelete).toEqual(['g1', 'g2']);
    expect(action.estimateId).toBe('est-001');
  });

  it('should create an action to edit a typical without a valid deletedLineItemIdsWithLinkedAnnotations', () => {
    const typicalData: TypicalDefinition = <any>{ typicalHeaderId: '111', typicalHeaderName: 'typi' };
    const deletedLineItemIdsWithLinkedAnnotations = [];
    const annotationGroupIdsToDelete = [];
    const estimateId = 'est-001';
    const action = TypicalsActions.editTypical({
      typicalData,
      deletedLineItemIdsWithLinkedAnnotations,
      annotationGroupIdsToDelete,
      estimateId,
    });

    expect(action.type).toBe('[Typicals] Edit Typical');
    expect(action.typicalData).toBeDefined();
    expect(action.typicalData.typicalHeaderId).toEqual('111');
    expect(action.typicalData.typicalHeaderName).toEqual('typi');
    expect(action.deletedLineItemIdsWithLinkedAnnotations).toBeDefined();
    expect(action.deletedLineItemIdsWithLinkedAnnotations).toEqual([]);
    expect(action.annotationGroupIdsToDelete).toEqual([]);
    expect(action.estimateId).toBe('est-001');
  });

  it('should create an action to signal successful editing of a typical', () => {
    const response = true;
    const action = TypicalsActions.editTypicalSuccess({ typicalHeaderId: '111' });

    expect(action.type).toBe('[Typicals] Edit Typical Success');
    expect(action.typicalHeaderId).toBe('111');
  });

  it('should create an action to typical Error', () => {
    const action = TypicalsActions.typicalError();

    expect(action.type).toBe('[Typicals] Typical Error');
  });

  it('should create an action to add items to a typical', () => {
    const typicalInfo = { typicalHeaderId: '111', typicalDefinitionIds: ['1'], estimateId: 'est-001' };
    const action = TypicalsActions.addItemsToTypical({ typicalInfo });

    expect(action.type).toBe('[Typicals] Add Items To Typical');
    expect(action.typicalInfo).toBeDefined();
    expect(action.typicalInfo.typicalHeaderId).toEqual('111');
    expect(action.typicalInfo.typicalDefinitionIds).toEqual(['1']);
    expect(action.typicalInfo.estimateId).toEqual(['est-001']);
  });

  it('should create an action to signal successful adding items to a typical', () => {
    const response = true;
    const action = TypicalsActions.addItemsToTypicalSuccess({ typicalHeaderId: '111' });

    expect(action.type).toBe('[Typicals] Add Items To Typical Success');
    expect(action.typicalHeaderId).toBe('111');
  });

  it('should create an action to get a typical definition', () => {
    const estimateId = 'estimate123';
    const typicalHeaderId = 'header456';
    const action = TypicalsActions.getTypicalDefinition({ estimateId, typicalHeaderId });

    expect(action.type).toBe('[Typicals] Get Typical Definition');
    expect(action.estimateId).toBe(estimateId);
    expect(action.typicalHeaderId).toBe(typicalHeaderId);
  });

  it('should create an action to indicate successful retrieval of a typical definition', () => {
    const response: TypicalDefinition = {
      typicalHeaderId: 'header123',
      items: [] as EstimateLineItem[],
      tags: [] as WbsTagForTypical[],
      typicalHeaderName: 'typicalHeaderName',
      categoryId: 'categoryId',
      categoryName: 'categoryName',
    };

    const action = TypicalsActions.getTypicalDefinitionSuccess({ response });

    expect(action.type).toBe('[Typicals] Get Typical Definition Success');
    expect(action.response).toEqual(response);
  });
});
