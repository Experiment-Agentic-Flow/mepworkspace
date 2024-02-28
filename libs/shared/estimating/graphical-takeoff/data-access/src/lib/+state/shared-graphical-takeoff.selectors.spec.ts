import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';
import {
  initialSharedGraphicalTakeoffState,
  sharedGraphicalTakeoffAdapter,
  SharedGraphicalTakeoffPartialState,
} from './shared-graphical-takeoff.reducer';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

describe('SharedGraphicalTakeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSharedGraphicalTakeoffId = (it: SharedGraphicalTakeoffEntity) => it.id;
  const createSharedGraphicalTakeoffEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SharedGraphicalTakeoffEntity);

  let state: SharedGraphicalTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedGraphicalTakeoff: sharedGraphicalTakeoffAdapter.setAll(
        [
          createSharedGraphicalTakeoffEntity('PRODUCT-AAA'),
          createSharedGraphicalTakeoffEntity('PRODUCT-BBB'),
          createSharedGraphicalTakeoffEntity('PRODUCT-CCC'),
        ],
        {
          ...initialSharedGraphicalTakeoffState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
          isMigratingCompanyStylesInProgress: true,
          showRenameCurrentDrawingForm: true,
          showAddImageNoProjectPopup: true,
        }
      ),
    };
  });

  describe('SharedGraphicalTakeoff Selectors', () => {
    it('getAllSharedGraphicalTakeoff() should return the list of SharedGraphicalTakeoff', () => {
      const results = SharedGraphicalTakeoffSelectors.getAllSharedGraphicalTakeoff(state);
      const selId = getSharedGraphicalTakeoffId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSharedGraphicalTakeoffLoaded() should return the current "loaded" status', () => {
      const result = SharedGraphicalTakeoffSelectors.getSharedGraphicalTakeoffLoaded(state);

      expect(result).toBe(true);
    });

    it('getSharedGraphicalTakeoffError() should return the current "error" state', () => {
      const result = SharedGraphicalTakeoffSelectors.getSharedGraphicalTakeoffError(state);

      expect(result).toBe(ERROR_MSG);
    });

    it('getMigratingCompanyStylesProgress() should return the current "isMigratingCompanyStylesInProgress" state', () => {
      const result = SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress(state);

      expect(result).toBe(true);
    });

    it('getShowRenameCurrentDrawingForm() should return showRenameCurrentDrawingForm value', () => {
      const result = SharedGraphicalTakeoffSelectors.getShowRenameCurrentDrawingForm(state);
      expect(result).toBe(true);
    });
  });
  it('getShowAddImageNoProjectPopup() should return showAddImageNoProjectPopup value', () => {
    const result = SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup(state);
    expect(result).toBe(true);
  });
});
