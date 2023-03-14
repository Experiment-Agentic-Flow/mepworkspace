/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';

import * as QCShellReducer from './quick-connector-shell.reducer';
import * as QCActions from './quick-connector-shell.actions';
import { StateMocks } from '../mocks/state.mocks';

describe('QCShell reducer', () => {
  describe('Solutions reducer', () => {
    using
      .cases(
        [
          // unknown action
          {} as any,
          {
            solutions: QCShellReducer.initialSolutionsState.solutions,
            solutionsWithDescriptions: QCShellReducer.initialSolutionsState.solutions,
            selectedSolution: QCShellReducer.initialSolutionsState.selectedSolution,
            showRetrievingSolutionsLoading: QCShellReducer.initialSolutionsState.showRetrievingSolutionsLoading,
          },
        ],
        [
          // selectedSolution
          QCActions.selectSolution({
            selectedSolution: StateMocks.solutions[0],
          }),
          {
            solutions: QCShellReducer.initialSolutionsState.solutions,
            solutionsWithDescriptions: QCShellReducer.initialSolutionsState.solutions,
            selectedSolution: StateMocks.solutions[0],
            showRetrievingSolutionsLoading: QCShellReducer.initialSolutionsState.showRetrievingSolutionsLoading,
          },
        ],
        [
          // loadSuccess
          QCActions.loadSuccess({
            solutions: StateMocks.solutions,
          }),
          {
            solutions: StateMocks.solutions,
            solutionsWithDescriptions: StateMocks.solutions,
            selectedSolution: QCShellReducer.initialSolutionsState.selectedSolution,
            showRetrievingSolutionsLoading: QCShellReducer.initialSolutionsState.showRetrievingSolutionsLoading,
          },
        ],
        [
          // loadDescriptions
          QCActions.loadDescriptions({
            entities: StateMocks.entitiesWithDiameters,
          }),
          {
            solutions: [],
            solutionsWithDescriptions: [],
            selectedSolution: QCShellReducer.initialSolutionsState.selectedSolution,
            showRetrievingSolutionsLoading: QCShellReducer.initialSolutionsState.showRetrievingSolutionsLoading,
          },
        ],
        [
          // loadDescriptionsSuccess
          QCActions.loadDescriptionsSuccess({
            solutionsWithDescription: StateMocks.solutionsWithArticleDataNewDescriptionWithDiameters,
          }),
          {
            solutions: StateMocks.solutionsWithArticleDataNewDescriptionWithDiameters,
            solutionsWithDescriptions: StateMocks.solutionsWithArticleDataNewDescriptionWithDiameters,
            selectedSolution: QCShellReducer.initialSolutionsState.selectedSolution,
            showRetrievingSolutionsLoading: QCShellReducer.initialSolutionsState.showRetrievingSolutionsLoading,
          },
        ],
        [
          // retrievingSolutionsShowLoadingScreen
          QCActions.retrievingSolutionsShowLoadingScreen({
            showRetrievingSolutionsLoading: StateMocks.storeState.Solutions.showRetrievingSolutionsLoading,
          }),
          {
            solutions: [],
            solutionsWithDescriptions: [],
            selectedSolution: QCShellReducer.initialSolutionsState.selectedSolution,
            showRetrievingSolutionsLoading: QCShellReducer.initialSolutionsState.showRetrievingSolutionsLoading,
          },
        ],
        [
          // error
          QCActions.error({
            error: 'error',
          }),
          {
            solutions: QCShellReducer.initialSolutionsState.solutions,
            solutionsWithDescriptions: QCShellReducer.initialSolutionsState.solutions,
            selectedSolution: QCShellReducer.initialSolutionsState.selectedSolution,
            showRetrievingSolutionsLoading: false,
          },
        ]
      )
      .it('actions', (action, expectedState) => {
        const result = QCShellReducer.reducerSolutions(QCShellReducer.initialSolutionsState, action);
        expect(result).toEqual(expectedState);
      });
  });

  describe('Error reducer', () => {
    using
      .cases([
        // error
        QCActions.error({
          error: StateMocks.errorValue,
        }),
        { error: StateMocks.errorValue },
      ])
      .it('actions', (errorAction, expectedErrors) => {
        const result = QCShellReducer.reducerError(QCShellReducer.initialErrorState, errorAction);
        expect(result).toEqual(expectedErrors);
      });

    it('getSelectedSolution()', () => {
      const result = QCShellReducer.getSelectedSolution(StateMocks.storeState);
      expect(result).toEqual(StateMocks.storeState.Solutions.selectedSolution);
    });

    it('getSolutions()', () => {
      const results = QCShellReducer.getSolutionsWithDescriptions(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Solutions.solutions);
    });

    it('getShowLoadingScreen', () => {
      const results = QCShellReducer.getShowLoadingScreen(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Solutions.showRetrievingSolutionsLoading);
    });

    it('getError()', () => {
      const results = QCShellReducer.getError(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Error.error);
    });
  });
});
