import { ManageContractorsEntity } from './manage-contractors.models';
import {
  manageContractorsAdapter,
  ManageContractorsPartialState,
  initialManageContractorsState,
} from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';


describe('ManageContractors Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getManageContractorsId = (it: ManageContractorsEntity) => it.id;
  const createManageContractorsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as ManageContractorsEntity);

  let state: ManageContractorsPartialState;

  beforeEach(() => {
    state = {
      manageContractors: manageContractorsAdapter.setAll(
        [
          createManageContractorsEntity('PRODUCT-AAA'),
          createManageContractorsEntity('PRODUCT-BBB'),
          createManageContractorsEntity('PRODUCT-CCC'),
        ],
        {
          ...initialManageContractorsState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
          assignPopupVisible: false
        }
      ),
    };
  });

  describe('ManageContractors Selectors', () => {
    it('getAllManageContractors() should return the list of ManageContractors', () => {
      const results = ManageContractorsSelectors.getAllManageContractors(state);
      const selId = getManageContractorsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = ManageContractorsSelectors.getSelected(state) as ManageContractorsEntity;
      const selId = getManageContractorsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getManageContractorsLoaded() should return the current "loaded" status', () => {
      const result = ManageContractorsSelectors.getManageContractorsLoaded(state);

      expect(result).toBe(true);
    });

    it('getManageContractorsError() should return the current "error" state', () => {
      const result = ManageContractorsSelectors.getManageContractorsError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });

  describe('isAssignPopupVisible', () => {
    it('should return popup visibleflag', () => {
      state = {
        manageContractors: {
          ...initialManageContractorsState,
          assignPopupVisible: true
        }
      }
      const result = ManageContractorsSelectors.isAssignPopupVisible(state);
      expect(result).toEqual(true);
    });
  });
});
