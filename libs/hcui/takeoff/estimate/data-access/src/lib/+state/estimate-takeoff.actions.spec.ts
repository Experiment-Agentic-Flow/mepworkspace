import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

describe('EstimateTakeoff Actions', () => {
  it('should return estimateTakeoffError action', () => {
    expect(EstimateTakeoffActions.estimateTakeoffError().type).toBe('[EstimateTakeoff] Error');
  });

  it('should return createAssembly action', () => {
    expect(EstimateTakeoffActions.createAssembly({ assembly: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Create Assembly'
    );
  });

  it('should return createAssemblySuccess action', () => {
    expect(EstimateTakeoffActions.createAssemblySuccess({ assembly: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Create Assembly Success'
    );
  });

  it('should return createLineItem action', () => {
    expect(EstimateTakeoffActions.createLineItem({ item: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Create Line Item'
    );
  });

  it('should return createLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.createLineItemSuccess({ item: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Create Line Item Success'
    );
  });

  it('should return clearSelectedLineItem action', () => {
    expect(EstimateTakeoffActions.clearSelectedLineItem().type).toBe('[EstimateTakeoff] Clear Selected Line Item');
  });

  it('should return duplicateAssembly action', () => {
    expect(EstimateTakeoffActions.duplicateAssembly({ assembly: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Duplicate Assembly'
    );
  });

  it('should return duplicateAssemblySuccess action', () => {
    expect(EstimateTakeoffActions.duplicateAssemblySuccess({ assembly: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Duplicate Assembly Success'
    );
  });

  it('should return duplicateEstimateLineItem action', () => {
    expect(EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Duplicate Estimate Line Item'
    );
  });

  it('should return duplicateEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.duplicateEstimateLineItemSuccess({ lineItem: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Duplicate Estimate Line Item Success'
    );
  });

  it('should return setLineItemDescriptionUniqueError action', () => {
    expect(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }).type).toBe(
      '[EstimateTakeoff] Set Line Item Description Unique Error'
    );
  });

  it('should return generateAutoFittingsWithLineItems action', () => {
    expect(
      EstimateTakeoffActions.generateAutoFittingsWithLineItems({
        estimateLineItem: <EstimateLineItem>{},
      }).type
    ).toBe('[EstimateTakeoff] Generate Auto Fittings With Line Items');
  });

  it('should return createLineItems action', () => {
    expect(EstimateTakeoffActions.createLineItems({ lineItems: [<EstimateLineItem>{}] }).type).toBe(
      '[EstimateTakeoff] Create Line Items'
    );
  });

  it('should return createLineItemsSuccess action', () => {
    expect(EstimateTakeoffActions.createLineItemsSuccess({ lineItems: [<EstimateLineItem>{}] }).type).toBe(
      '[EstimateTakeoff] Create Line Items Success'
    );
  });

  it('should return addAssemblyComponentItem action', () => {
    expect(
      EstimateTakeoffActions.addAssemblyComponentItem({
        updates: { assemblyItem: <any>{}, assemblyType: AssemblyType.Count },
      }).type
    ).toBe('[EstimateTakeoff] Add an Assembly Component Item');
  });

  it('should return deleteAssemblyComponentItem action', () => {
    expect(
      EstimateTakeoffActions.deleteAssemblyComponentItem({
        updates: { assemblyItem: <any>{}, assemblyType: AssemblyType.Count },
      }).type
    ).toBe('[EstimateTakeoff] Delete Assembly Component Item');
  });

  it('should return updateAssemblyComponentItem action', () => {
    expect(
      EstimateTakeoffActions.updateAssemblyComponentItem({
        updates: { assemblyItem: <any>{}, assemblyType: AssemblyType.Count },
      }).type
    ).toBe('[EstimateTakeoff] Update Assembly Component Item');
  });

  it('should return updateLineItemQuantities action', () => {
    expect(
      EstimateTakeoffActions.updateLineItemQuantities({
        itemId: 'id1',
        count: 3,
        length: 1,
      }).type
    ).toBe('[EstimateTakeoff] Update Line Item Quantities');
  });

  it('should return deleteLineItemsByAnnotationGroup action', () => {
    expect(
      EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({
        itemIds: ['id1', 'id2'],
        fittingId: 'id',
      }).type
    ).toBe('[EstimateTakeoff] Delete Line Items By Annotation Group');
  });

  it('should return deleteLineItemsByAnnotationGroupSuccess action', () => {
    expect(
      EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({
        fittingId: 'id',
      }).type
    ).toBe('[EstimateTakeoff] Delete Line Items By Annotation Group Success');
  });

  it('should return updateLineItemQuantities action', () => {
    expect(EstimateTakeoffActions.updateLineItemQuantitiesSuccess().type).toBe(
      '[EstimateTakeoff] Update Line Item Quantities Success'
    );
  });

  it('should return deleteLineItemsByAnnotations action', () => {
    const annotationDetails = {
      annotationGroup: <any>{},
      countedCount: 5,
      countedLength: 2,
    };

    expect(
      EstimateTakeoffActions.deleteLineItemsByAnnotations({
        itemIds: ['id1', 'id2'],
        annotationDetails: annotationDetails,
      }).type
    ).toBe('[EstimateTakeoff] Delete Line Items By Annotations');
  });

  it('should return deleteLineItemsByAnnotationsSuccess action', () => {
    const annotationDetails = {
      annotationGroup: <any>{},
      countedCount: 5,
      countedLength: 2,
    };
    expect(
      EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({ annotationDetails: annotationDetails }).type
    ).toBe('[EstimateTakeoff] Delete Line Items By Annotations Success');
  });

  it('should return saveLineItemsBySagaSuccess action', () => {
    expect(
      EstimateTakeoffActions.saveLineItemsBySagaSuccess({
        lineItems: [<EstimateLineItem>{}],
      }).type
    ).toBe('[EstimateTakeoff] Save Line Item By Saga Success');
  });

  it('should return saveTakeoffBySagaError action', () => {
    expect(EstimateTakeoffActions.saveTakeoffBySagaError().type).toBe('[EstimateTakeoff] Save Takeoff By Saga Error');
  });

  it('should return initializeStateForSagaTakeoff action', () => {
    expect(EstimateTakeoffActions.initializeStateForSagaTakeoff().type).toBe(
      '[EstimateTakeoff] Initialize State For Saga Takeoff'
    );
  });

  it('should return retryStateForSagaTakeoff action', () => {
    expect(EstimateTakeoffActions.retryStateForSagaTakeoff().type).toBe(
      '[EstimateTakeoff] Retry State For Saga Takeoff'
    );
  });

  it('should return replaceEstimateLineItem action', () => {
    expect(
      EstimateTakeoffActions.replaceEstimateLineItem({
        estimateId: 'estimateId',
        itemToReplace: <EstimateLineItem>{},
        selectedLineItem: <EstimateLineItem>{},
        isReplaceAllEnabled: true,
      }).type
    ).toBe('[EstimateTakeoff] Replace Estimate Line Item');
  });

  it('should return replaceEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.replaceEstimateLineItemSuccess().type).toBe(
      '[EstimateTakeoff] Replace Estimate Line Item Success'
    );
  });
});
