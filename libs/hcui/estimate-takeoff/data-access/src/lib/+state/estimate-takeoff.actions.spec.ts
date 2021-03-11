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

  it('should return createEstimateLineItem action', () => {
    expect(EstimateTakeoffActions.createEstimateLineItem({ item: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Create EstimateLineItem'
    );
  });

  it('should return createEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.createEstimateLineItemSuccess({ item: <EstimateLineItem>{} }).type).toBe(
      '[EstimateTakeoff] Create EstimateLineItem Success'
    );
  });

  it('should return resetSelectedEstimateLineItem action', () => {
    expect(EstimateTakeoffActions.resetSelectedEstimateLineItem().type).toBe(
      '[EstimateTakeoff] Reset Selected EstimateLineItem'
    );
  });
});
