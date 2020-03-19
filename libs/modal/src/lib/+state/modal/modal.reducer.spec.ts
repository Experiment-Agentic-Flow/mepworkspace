import { ModalLoaded } from './modal.actions';
import { ModalState, Entity, initialState, reducer } from './modal.reducer';

describe('Modal Reducer', () => {
  const getModalId = it => it['id'];
  let createModal;

  beforeEach(() => {
    createModal = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Modal actions ', () => {
    it('should return set the list of known Modal', () => {
      const modals = [createModal('PRODUCT-AAA'), createModal('PRODUCT-zzz')];
      const action = new ModalLoaded(modals);
      const result: ModalState = reducer(initialState, action);
      const selId: string = getModalId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
