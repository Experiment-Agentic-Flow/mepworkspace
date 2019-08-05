// Copyright (c) Trimble Inc. All rights reserved.
import { initialTreeViewState, reducerTreeView } from './es-shell.reducer';

describe('Drawings Reducer', () => {
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing =>
      <any>{
        id: id,
        name: name
      };
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const treeViewReducer = reducerTreeView(initialTreeViewState);

      expect(treeViewReducer).toBe(initialTreeViewState);
    });
  });
});
