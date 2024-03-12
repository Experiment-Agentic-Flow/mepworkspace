import { Action } from '@ngrx/store';

import * as SinglelinediagramActions from './singlelinediagram.actions';
import { SinglelinediagramEntity } from './singlelinediagram.models';
import {
  SinglelinediagramState,
  initialSinglelinediagramState,
  singlelinediagramReducer,
} from './singlelinediagram.reducer';

describe('Singlelinediagram Reducer', () => {
  const createSinglelinediagramEntity = (id: string, name = ''): SinglelinediagramEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid Singlelinediagram actions', () => {
    it('loadSinglelinediagramSuccess should return the list of known Singlelinediagram', () => {
      const singlelinediagram = [
        createSinglelinediagramEntity('PRODUCT-AAA'),
        createSinglelinediagramEntity('PRODUCT-zzz'),
      ];
      const action = SinglelinediagramActions.loadSinglelinediagramSuccess({ singlelinediagram });

      const result: SinglelinediagramState = singlelinediagramReducer(initialSinglelinediagramState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = singlelinediagramReducer(initialSinglelinediagramState, action);

      expect(result).toBe(initialSinglelinediagramState);
    });
  });
});
