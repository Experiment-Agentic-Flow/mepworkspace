/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { Entity, NodeSolution } from '../util/element-model';

/**
 * Error action
 */
export const error = createAction('[General] Error', props<{ error: any }>());

/**
 * Select solution action
 */
export const selectSolution = createAction(
  '[Solutions list] Select solution',
  props<{ selectedSolution: NodeSolution }>()
);

/**
 * Load solutions action
 */
export const loadSolutions = createAction('[Solutions list] Load solutions');

/**
 * Load success action
 */
export const loadSuccess = createAction(
  '[Solutions list] Load success',
  props<{ solutions: NodeSolution[] }>()
);

/**
 * Load descriptions
 */
export const loadDescriptions = createAction(
  '[Solutions list] Load descriptions',
  props<{ entities: Entity[] }>()
);

/**
 * Load descriptions success
 */
export const loadDescriptionsSuccess = createAction(
  '[Solutions list] Load descriptions success',
  props<{ solutionsWithDescription: NodeSolution[] }>()
);

/**
 * Load descriptions success
 */
export const refreshState = createAction(
  '[Solutions list] Refresh state'
);

/** Show retrieving solutions loading screen Action */
export const retrievingSolutionsShowLoadingScreen = createAction(
  'Show retrieving solutions loading succes',
  props<{ showRetrievingSolutionsLoading: boolean }>()
);
