import { SinglelinediagramEntity } from './singlelinediagram.models';
import {
  singlelinediagramAdapter,
  SinglelinediagramPartialState,
  initialSinglelinediagramState,
} from './singlelinediagram.reducer';
import * as SinglelinediagramSelectors from './singlelinediagram.selectors';

describe('Singlelinediagram Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSinglelinediagramId = (it: SinglelinediagramEntity) => it.id;
  const createSinglelinediagramEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    }) as SinglelinediagramEntity;

  let state: SinglelinediagramPartialState;

  beforeEach(() => {
    state = {
      singlelinediagram: singlelinediagramAdapter.setAll(
        [
          createSinglelinediagramEntity('PRODUCT-AAA'),
          createSinglelinediagramEntity('PRODUCT-BBB'),
          createSinglelinediagramEntity('PRODUCT-CCC'),
        ],
        {
          ...initialSinglelinediagramState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('Singlelinediagram Selectors', () => {
    it('selectAllSinglelinediagram() should return the list of Singlelinediagram', () => {
      const results = SinglelinediagramSelectors.selectAllSinglelinediagram(state);
      const selId = getSinglelinediagramId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = SinglelinediagramSelectors.selectEntity(state) as SinglelinediagramEntity;
      const selId = getSinglelinediagramId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectSinglelinediagramLoaded() should return the current "loaded" status', () => {
      const result = SinglelinediagramSelectors.selectSinglelinediagramLoaded(state);

      expect(result).toBe(true);
    });

    it('selectSinglelinediagramError() should return the current "error" state', () => {
      const result = SinglelinediagramSelectors.selectSinglelinediagramError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
