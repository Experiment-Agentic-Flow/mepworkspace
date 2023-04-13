import { createFeatureSelector } from '@ngrx/store';
import { AssemblyTakeoffState, ASSEMBLY_TAKEOFF_FEATURE_KEY } from './assembly-takeoff.reducer';

export const getAssemblyTakeoffState = createFeatureSelector<AssemblyTakeoffState>(ASSEMBLY_TAKEOFF_FEATURE_KEY);
