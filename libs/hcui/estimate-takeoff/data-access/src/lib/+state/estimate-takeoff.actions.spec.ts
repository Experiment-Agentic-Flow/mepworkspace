import { EstimateLineItem, WbsNode, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

describe('EstimateTakeoff Actions', () => {
  it('should return estimateTakeoffError action', () => {
    expect(EstimateTakeoffActions.estimateTakeoffError().type).toBe('[EstimateTakeoff] Error');
  });

  it('should return setActivateTakeoff action', () => {
    expect(EstimateTakeoffActions.setActivateTakeoff({ activated: true }).type).toBe(
      '[EstimateTakeoff] Set Activate Takeoff'
    );
  });

  it('should return toggleAddTakeoffItemSlider action', () => {
    expect(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: false }).type).toBe(
      '[EstimateTakeoff] Toggle Add to Takeoff Item Slider'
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

  it('should return updateSelectedLineItemAssemblyDetails action', () => {
    expect(EstimateTakeoffActions.updateAssemblyItem({ assemblyItem: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff]  Updating an Assembly Item'
    );
  });

  it('should return setLineItemDescriptionUniqueError action', () => {
    expect(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }).type).toBe(
      '[EstimateTakeoff] Set Line Item Description Unique Error'
    );
  });

  it('should return deleteAssemblyItem action', () => {
    expect(EstimateTakeoffActions.deleteAssemblyItem({ assemblyItem: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Deleting an Assembly Item'
    );
  });

  it('should return cacheLineItemToCreate action', () => {
    expect(
      EstimateTakeoffActions.cacheLineItemToCreate({ lineItem: <EstimateLineItem>{}, node: <WbsNode>{} }).type
    ).toBe('[EstimateTakeoff] Cache Line Item To Create');
  });

  it('should return saveLineItem action', () => {
    expect(EstimateTakeoffActions.saveLineItem({ node: <WbsNode>{}, estimateItem: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Save Line Item'
    );
  });

  it('should return addAssemblyItem action', () => {
    expect(EstimateTakeoffActions.addAssemblyItem({ assemblyItem: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff]  Add an Assembly Item'
    );
  });

  it('should return buildLineItem action', () => {
    expect(
      EstimateTakeoffActions.buildLineItem({ estimateLineItem: <EstimateLineItem>{}, wbsNodes: <WbsNodeExtended[]>{} })
        .type
    ).toBe('[EstimateTakeoff] Build Line Item');
  });
});
