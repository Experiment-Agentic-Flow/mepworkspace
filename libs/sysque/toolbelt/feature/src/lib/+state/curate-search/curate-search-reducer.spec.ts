/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import {
  getCurateSearchOptionsActionSuccess,
  searchForCurateSearchActionSuccess,
  showAddFittingResultPanelAction,
} from './curate-search-actions';
import { CurateSearchReducer, CurateSearchState, addCurateSearchResult } from './curate-search-reducer';

describe('addCurateSearchResult', () => {
  it('should add the old result to the response when resetIndex is false', () => {
    const r1 = new ResultInformation();
    const r2 = new ResultInformation();
    const r3 = new ResultInformation();
    const r4 = new ResultInformation();
    const state: CurateSearchState = {
      curateSearchResult: [r1, r2],
    };
    const response: ResultInformation[] = [r3, r4];

    const result = addCurateSearchResult(state, response);

    expect(result).toEqual([r1, r2, r3, r4]);
  });

  it('should update showAddFittingResultPanel with the action mode', () => {
    const state: CurateSearchState = {
      showAddFittingResultPanel: false,
    };
    const action = showAddFittingResultPanelAction({ mode: true });

    const result = CurateSearchReducer(state, action);

    expect(result.showAddFittingResultPanel).toEqual(true);
  });

  it('should update curateSearchResult, lastCurateSearchQuery, and curateSearchLastIndex', () => {
    const oldItem = new ResultInformation();
    const newItem = new ResultInformation();
    const oldQuery = new CurateSearchVm();
    const newQuery = new CurateSearchVm();
    const state: CurateSearchState = {
      curateSearchResult: [oldItem],
      lastCurateSearchQuery: oldQuery,
      curateSearchLastIndex: 0,
    };
    const action = searchForCurateSearchActionSuccess({
      response: [newItem],
      lastCurateSearchQuery: oldQuery,
    });

    const result = CurateSearchReducer(state, action);

    expect(result.curateSearchResult).toEqual([oldItem, newItem]);
    expect(result.lastCurateSearchQuery).toEqual(newQuery);
  });

  it('should update curateSearchOptions with the action response', () => {
    const state: CurateSearchState = {
      curateSearchOptions: ['old option'],
    };
    const action = getCurateSearchOptionsActionSuccess({ response: ['new option'] });

    const result = CurateSearchReducer(state, action);

    expect(result.curateSearchOptions).toEqual(['new option']);
  });

  it('should add the old result to the response when resetIndex is false', () => {
    const r1 = new ResultInformation();
    const r2 = new ResultInformation();
    const r3 = new ResultInformation();
    const state: CurateSearchState = {
      curateSearchResult: [r1, r2],
    };
    const response: ResultInformation[] = [r3];

    const result = addCurateSearchResult(state, response);

    expect(result).toEqual([r1, r2, r3]);
  });

  it('should return the response when curateSearchResult is undefined', () => {
    const r1 = new ResultInformation();
    const state: CurateSearchState = {
      curateSearchResult: undefined,
    };
    const response: ResultInformation[] = [r1];

    const result = addCurateSearchResult(state, response);

    expect(result).toEqual([r1]);
  });
});
