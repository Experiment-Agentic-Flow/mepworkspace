/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';

import * as QCShellReducer from './qc-shell.reducer';
import * as QCActions from './qc-shell.actions';
import { StateMocks } from './state.mocks';

describe('NSShell reducer', () => {
  describe('Solutions reducer', () => {
    using
      .cases(
        [
          // unknown action
          {} as any,
          {
            solutions: QCShellReducer.initialSolutionsState.solutions,
            selectedSolution:
              QCShellReducer.initialSolutionsState.selectedSolution,
            showSolutionsLoadingScreen:
              QCShellReducer.initialSolutionsState.showSolutionsLoadingScreen
          }
        ],
        [
          // selectedSolution
          QCActions.selectSolution({
            selectedSolution: StateMocks.solutions[0]
          }),
          {
            solutions: QCShellReducer.initialSolutionsState.solutions,
            selectedSolution: StateMocks.solutions[0],
            showSolutionsLoadingScreen:
              QCShellReducer.initialSolutionsState.showSolutionsLoadingScreen
          }
        ],
        [
          // loadSuccess
          QCActions.loadSuccess({
            solutions: StateMocks.solutions
          }),
          {
            solutions: StateMocks.solutions,
            selectedSolution:
              QCShellReducer.initialSolutionsState.selectedSolution,
            showSolutionsLoadingScreen:
              QCShellReducer.initialSolutionsState.showSolutionsLoadingScreen
          }
        ],
        [
          // loadDescriptions
          QCActions.loadDescriptions({
            entities: StateMocks.entities
          }),
          {
            solutions: [],
            selectedSolution:
              QCShellReducer.initialSolutionsState.selectedSolution,
            showSolutionsLoadingScreen:
              QCShellReducer.initialSolutionsState.showSolutionsLoadingScreen
          }
        ],
        [
          // loadDescriptionsSuccess
          QCActions.loadDescriptionsSuccess({
            solutionsWithDescription: StateMocks.solutionsWithArticleDataNewDescription
          }),
          {
            solutions: StateMocks.solutionsWithArticleDataNewDescription,
            selectedSolution:
              QCShellReducer.initialSolutionsState.selectedSolution,
            showSolutionsLoadingScreen:
              QCShellReducer.initialSolutionsState.showSolutionsLoadingScreen
          }
        ],
        [
          // error
          QCActions.error({
            error: 'error'
          }),
          {
            solutions: QCShellReducer.initialSolutionsState.solutions,
            selectedSolution:
              QCShellReducer.initialSolutionsState.selectedSolution,
            showSolutionsLoadingScreen: false
          }
        ]
      )
      .it('actions', (selectSolutionAction, expectedSolutions) => {
        const result = QCShellReducer.reducerSolutions(
          QCShellReducer.initialSolutionsState,
          selectSolutionAction
        );
        expect(result).toEqual(expectedSolutions);
      });
  });

  describe('Error reducer', () => {
    using
      .cases([
        // error
        QCActions.error({
          error: StateMocks.errorValue
        }),
        { error: StateMocks.errorValue }
      ])
      .it('actions', (errorAction, expectedErrors) => {
        const result = QCShellReducer.reducerError(
          QCShellReducer.initialErrorState,
          errorAction
        );
        expect(result).toEqual(expectedErrors);
      });

    it('getSelectedSolution()', () => {
      const result = QCShellReducer.getSelectedSolution(StateMocks.storeState);
      expect(result).toEqual(StateMocks.storeState.Solutions.selectedSolution);
    });

    it('getSolutions()', () => {
      const results = QCShellReducer.getSolutions(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Solutions.solutions);
    });

    it('getShowLoadingScreen', () => {
      const results = QCShellReducer.getShowLoadingScreen(
        StateMocks.storeState
      );
      expect(results).toEqual(
        StateMocks.storeState.Solutions.showSolutionsLoadingScreen
      );
    });

    it('getError()', () => {
      const results = QCShellReducer.getError(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Error.error);
    });
  });
});
