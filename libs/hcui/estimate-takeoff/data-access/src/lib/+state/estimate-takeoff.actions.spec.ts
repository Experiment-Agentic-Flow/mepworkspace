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

  it('should return addEstimateLineItem action', () => {
    const estimateItem = <EstimateLineItem>{};
    expect(EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: estimateItem }).type).toBe(
      '[EstimateTakeoff] Add EstimateLineItem'
    );
  });

  it('should return addEstimateLineItemSuccess action', () => {
    expect(EstimateTakeoffActions.addEstimateLineItemSuccess({ isItemAdded: false }).type).toBe(
      '[EstimateTakeoff] Add EstimateLineItem Success'
    );
  });
});
