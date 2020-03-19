import { Entity, ModalState } from './modal.reducer';
import { modalQuery } from './modal.selectors';

describe('Modal Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getModalId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createModal = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      modal: {
        list: [createModal('PRODUCT-AAA'), createModal('PRODUCT-BBB'), createModal('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Modal Selectors', () => {
    it('getAllModal() should return the list of Modal', () => {
      const results = modalQuery.getAllModal(storeState);
      const selId = getModalId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedModal() should return the selected Entity', () => {
      const result = modalQuery.getSelectedModal(storeState);
      const selId = getModalId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = modalQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = modalQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
