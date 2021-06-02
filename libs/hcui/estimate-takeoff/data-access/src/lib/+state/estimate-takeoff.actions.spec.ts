import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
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
    expect(EstimateTakeoffActions.clearSelectedLineItem().type).toBe(
      '[EstimateTakeoff] Clear Selected Line Item'
    );
  });

  it('should return loadTotalLaborFromEstimateLineItem action', () => {
    expect(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItem({selectedEstimateId: 'test'}).type).toBe(
      '[EstimateTakeoff] Load Total Labor From Estimate Line Item'
    );
  });

  it('should return loadTotalLaborFromEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItemSuccess({labor: 0}).type).toBe(
      '[EstimateTakeoff] Load Total Labor From Estimate Line Item Success'
    );
  });

  it('should return loadLaborDetailFromEstimateLineItem action', () => {
    expect(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItem({selectedEstimateId: 'test'}).type).toBe(
      '[EstimateTakeoff] Load Labor Detail From Estimate Line Item'
    );
  });

  it('should return loadLaborDetailFromEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItemSuccess({breakdowns: {}}).type).toBe(
      '[EstimateTakeoff] Load Labor Detail From Estimate Line Item Success'
    );
  });

  it('should return loadTotalPriceFromEstimateLineItem action', () => {
    expect(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItem({selectedEstimateId: 'test'}).type).toBe(
      '[EstimateTakeoff] Load Total Price From Estimate Line Item'
    );
  });

  it('should return loadTotalPriceFromEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItemSuccess({price: 0}).type).toBe(
      '[EstimateTakeoff] Load Total Price From Estimate Line Item Success'
    );
  });
});
