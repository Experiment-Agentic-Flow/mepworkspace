import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';