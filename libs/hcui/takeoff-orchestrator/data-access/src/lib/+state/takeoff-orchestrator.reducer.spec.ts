import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { takeoffOrchestratorReducer, initialState, TakeoffOrchestratorState } from './takeoff-orchestrator.reducer';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';

describe('TakeoffOrchestrator Reducer', () => {
  it('should set takeoffResultInformation when takeoffCreated()', () => {
    const takeoffInformation = {
      estimateLineItems: [{ id: '1' } as EstimateLineItem],
      annotationGroup: { id: '3' } as AnnotationGroup,
    };
    const action = TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: takeoffInformation });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.takeoffResultInformation).toBe(takeoffInformation);
  });

  it('should set takeoffErrorInformation when takeoffError()', () => {
    const takeoffErrorInformation = {
      descriptionNotUniqueError: false,
    };
    const action = TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: takeoffErrorInformation });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.takeoffErrorInformation).toBe(takeoffErrorInformation);
  });
});
