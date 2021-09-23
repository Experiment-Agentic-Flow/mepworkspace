import { createFeatureSelector } from '@ngrx/store';
import {
  ORCHESTRATION_FEATURE_KEY,
  OrchestrationPartialState,
} from './orchestration.reducer';

// Lookup the 'Orchestration' feature state managed by NgRx
export const getOrchestrationState = createFeatureSelector<OrchestrationPartialState>(ORCHESTRATION_FEATURE_KEY);




