import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor } from '../models/assembly-price-labor.model';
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
    expect(
      EstimateTakeoffActions.updateSelectedLineItemAssemblyDetails({ assemblyItems: <EstimateLineItem[]>{} }).type
    ).toBe('[EstimateTakeoff]  Update Line Item Assembly Details');
  });

  it('should return updateSelectedLineItemAssemblyDetailsCalculationSuccess action', () => {
    expect(
      EstimateTakeoffActions.updateSelectedLineItemAssemblyDetailsCalculationSuccess({
        calculated: <AssemblyPriceLabor>{},
      }).type
    ).toBe('[EstimateTakeoff] Update Line Item Assembly Details Calculation Success');
  });

  it('should return updateSelectedLineItemAssemblyDetailsCalculationFailed action', () => {
    expect(EstimateTakeoffActions.updateSelectedLineItemAssemblyDetailsCalculationFailed().type).toBe(
      '[EstimateTakeoff] Update Line Item Assembly Details Calculation Failed'
    );
  });
});
