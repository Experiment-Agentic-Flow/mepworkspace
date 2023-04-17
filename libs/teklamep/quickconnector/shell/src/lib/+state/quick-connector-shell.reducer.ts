/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import {
    createFeatureSelector,
    createSelector,
    createReducer,
    on,
    Action
  } from '@ngrx/store';
  
  import * as QCActions from './quick-connector-shell.actions';
  import { NodeSolution } from '../util/element-model';
  
  // ---------------------------------------------------------INTERFACES-------------------------------------------------------
  
  /**
   * solutions state interface
   */
  export interface SolutionsState {
    solutions: NodeSolution[];
    solutionsWithDescriptions: NodeSolution[];
    selectedSolution: NodeSolution;
    showRetrievingSolutionsLoading: boolean;
  }
  
  /**
   * error state interface
   */
  export interface ErrorState {
    error: any;
  }
  
  // ---------------------------------------------------------FEATURE SELECTORS-------------------------------------------------------
  
  /**
   * solutions state feature selector
   */
  export const getSolutionsState = createFeatureSelector<SolutionsState>(
    'Solutions'
  );
  
  /**
   * error state feature selector
   */
  export const getErrorState = createFeatureSelector<ErrorState>('Error');
  
  // ---------------------------------------------------------INITIAL STATES-------------------------------------------------------
  
  /**
   * solutions initial state
   */
  export const initialSolutionsState: SolutionsState = {
    solutions: [],
    solutionsWithDescriptions: [],
    selectedSolution: null,
    showRetrievingSolutionsLoading: false
  };
  
  /**
   * error initial state
   */
  export const initialErrorState: ErrorState = {
    error: undefined
  };
  
  // ---------------------------------------------------------REDUCERS-------------------------------------------------------
  
  /**
   * solutions reducer
   */
  const solutionsReducer = createReducer(
    initialSolutionsState,
    on(
      QCActions.selectSolution,
      (state, { selectedSolution }): SolutionsState => ({
        ...state,
        selectedSolution
      })
    ),
    on(
      QCActions.loadSuccess,
      (state, { solutions }): SolutionsState => ({
        ...state,
        solutions,
      })
    ),
    on(
      QCActions.loadDescriptionsSuccess,
      (state, { solutionsWithDescription }): SolutionsState => ({
        ...state,
        solutionsWithDescriptions: solutionsWithDescription
      })
    ),
    on(
      QCActions.retrievingSolutionsShowLoadingScreen,
      (state, { showRetrievingSolutionsLoading }): SolutionsState => ({
        ...state,
        showRetrievingSolutionsLoading
      })
    ),
    on(
      QCActions.error,
      (state): SolutionsState => ({
        ...state,
        showRetrievingSolutionsLoading : false
      })
    )
  );
  
  /**
   * error reducer
   */
  
  const errorReducer = createReducer(
    initialErrorState,
    on(
      QCActions.error,
      (state, { error }): ErrorState => ({
        ...state,
        error
      })
    )
  );
  
  /**
   * Reduces solutions
   * @param state state
   * @param action action
   * @returns solutions
   */
  export function reducerSolutions(
    state: SolutionsState | undefined,
    action: Action
  ): SolutionsState {
    return solutionsReducer(state, action);
  }
  
  /**
   * Reduces error
   */
  export function reducerError(
    state: ErrorState | undefined,
    action: Action
  ): ErrorState {
    return errorReducer(state, action);
  }
  
  // ---------------------------------------------------------SELECTORS-------------------------------------------------------
  
  /**
   * selected product selector
   */
  export const getSelectedSolution = createSelector(
    getSolutionsState,
    (state: SolutionsState) => state.selectedSolution
  );
  
  /**
   * solutions selector
   */
  export const getSolutionsWithDescriptions = createSelector(
    getSolutionsState,
    (state: SolutionsState) => state.solutionsWithDescriptions
  );

  /**
   * show loading screen selector
   */
  export const getShowLoadingScreen = createSelector(
    getSolutionsState,
    (state: SolutionsState) => state.showRetrievingSolutionsLoading
  );
  
  /**
   * error selector
   */
  export const getError = createSelector(
    getErrorState,
    (state: ErrorState) => state.error
  );
  