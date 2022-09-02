import { TakeoffOrchestratorState, TAKEOFFORCHESTRATOR_KEY } from './takeoff-orchestrator.reducer';
import { createFeatureSelector } from '@ngrx/store';

export const getTakeoffOrchestratorState = createFeatureSelector<TakeoffOrchestratorState>(TAKEOFFORCHESTRATOR_KEY);
