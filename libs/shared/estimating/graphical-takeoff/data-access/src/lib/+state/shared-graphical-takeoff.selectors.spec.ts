import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';
import {
  initialSharedGraphicalTakeoffState,
  sharedGraphicalTakeoffAdapter,
  SharedGraphicalTakeoffPartialState,
} from './shared-graphical-takeoff.reducer';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

describe('SharedGraphicalTakeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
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

  it('getMigratingCompanyStylesProgress() should return the current "isMigratingCompanyStylesInProgress" state', () => {
    const result = SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress(state);

    expect(result).toBe(true);
  });

  it('getShowRenameCurrentDrawingForm() should return showRenameCurrentDrawingForm value', () => {
    const result = SharedGraphicalTakeoffSelectors.getShowRenameCurrentDrawingForm(state);
    expect(result).toBe(true);
  });

  it('getShowAddImageNoProjectPopup() should return showAddImageNoProjectPopup value', () => {
    const result = SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup(state);
    expect(result).toBe(true);
  });
});
