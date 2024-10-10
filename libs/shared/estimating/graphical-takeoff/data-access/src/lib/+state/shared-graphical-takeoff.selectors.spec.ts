import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
    }) as SharedGraphicalTakeoffEntity;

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
          showAddImageNoProjectPopup: true,
          canvasMode: MODES.select,
          setPendingCalibration: { drawingId: 'drawingId' },
          takeoffEditingDisabled: false,
          polarMode: false,
          isInitializedCanvasManager: false,
        }
      ),
    };
  });

  it('getMigratingCompanyStylesProgress() should return the current "isMigratingCompanyStylesInProgress" state', () => {
    const result = SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress(state);

    expect(result).toBe(true);
  });

  it('getShowAddImageNoProjectPopup() should return showAddImageNoProjectPopup value', () => {
    const result = SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup(state);
    expect(result).toBe(true);
  });

  it('getCanvasMode() should return canvasMode value', () => {
    const result = SharedGraphicalTakeoffSelectors.getCanvasMode(state);
    expect(result).toBe(MODES.select);
  });

  it('getPendingCalibration() should return showScaleCalibratePane value', () => {
    const result = SharedGraphicalTakeoffSelectors.getPendingCalibration(state);
    expect(result).toEqual({ drawingId: 'drawingId' });
  });

  it('getTakeoffEditingDisabled() should return takeoffEditingDisabled value', () => {
    const result = SharedGraphicalTakeoffSelectors.getTakeoffEditingDisabled(state);
    expect(result).toEqual(false);
  });

  it('getPolarMode() should return polarMode value', () => {
    const result = SharedGraphicalTakeoffSelectors.getPolarMode(state);
    expect(result).toEqual(false);
  });

  it('getIsInitializedCanvasManager() should return isInitializedCanvasManager value', () => {
    const result = SharedGraphicalTakeoffSelectors.getIsInitializedCanvasManager(state);
    expect(result).toEqual(false);
  });
});
