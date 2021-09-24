import { createFeatureSelector } from '@ngrx/store';
import {
  ORCHESTRATION_FEATURE_KEY,
  OrchestrationPartialState,
} from './orchestration.reducer';

export const getOrchestrationState = createFeatureSelector<OrchestrationPartialState>(ORCHESTRATION_FEATURE_KEY);




