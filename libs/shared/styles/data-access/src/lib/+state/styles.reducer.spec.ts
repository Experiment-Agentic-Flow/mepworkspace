import * as stylesActions from './styles.actions';
import { reducer, StylesState, initialState } from './styles.reducer';
import { Style } from '@hcworkspace/data-models/estimate-models';

describe('styles Reducer', () => {

  beforeEach(() => { });

  describe('loadstylesSuccess', () => {
    it('should set loadstylesSuccess and stylesLoaded to true', () => {
      const mockPayload: Style[] = <any>[{ "id": "132556", "name": "CUSTOM RANK", "pointStyle": "", "strokeWidth": 25, "highlighterWidth": 8, "linePattern": "Solid", "pointSize": 15, "lineColor": "", "highlighterColor": "" }];
      const action = stylesActions.loadStylesSuccess({ payload: mockPayload });
      const result: StylesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.styles).toEqual(mockPayload);
    });
  });

  describe('loadstylesError', () => {
    it('should set loadstylesError to false', () => {
      const action = stylesActions.loadStylesError();
      const result: StylesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.styles).toEqual([]);
      expect(result.error).toBeTruthy();
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  describe('openCreateStyleDialog', () => {
    it('should set popupVisible to true', () => {
      const action = stylesActions.openCreateStyleDialog();
      const result: StylesState = reducer(initialState, action);

      expect(result.popupVisible).toBeTruthy();
    });
  });

  describe('cancelCreateStyleDialog', () => {
    it('should set popupVisible to false', () => {
      const action = stylesActions.cancelCreateStyleDialog();
      const result: StylesState = reducer(initialState, action);

      expect(result.popupVisible).toBeFalsy();
    });
  });

});