import { takeoffQuery } from './takeoff.selectors';
import { UniqueTakeoffs } from '@hcworkspace/hcui/legacy/takeoff/model';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('Takeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getTakeoffId = (it) => it['id'];
  //todo this needs to be typed
  let storeState;

  const createTakeoff = (fittingEntryId: string, price: number, labor: number): UniqueTakeoffs =>
    <any>{
      fittingEntryId: fittingEntryId,
      unitPrice: price,
      unitLabor: labor,
    };

  beforeEach(() => {
    storeState = {
      takeoff: {
        list: [
          { id: 'PRODUCT-AAA', name: '' },
          { id: 'PRODUCT-BBB', name: '' },
          { id: 'PRODUCT-CCC', name: '' },
        ],

        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        runActive: true,
        runValid: true,
        newRun: {
          id: 'newRun',
          takeoffId: 'takeoffId',
        },
        loaded: true,
        isTicksheetCollapsed: false,
        uniqueLuckinsTakeoffItems: [createTakeoff('123', 1, 2), createTakeoff('456', 5, 0)],
        auditTrail: [],
        takeoffDeleting: true,
        takeoffSaving: true,
        customSize: { customSize: '1' },
      },
    };
  });

  //devnote: selected id and name are not defined for takeoffstate
  describe('Takeoff Selectors', () => {
    it('getAllTakeoff() should return the list of Takeoff', () => {
      const results = takeoffQuery.getAllTakeoff(storeState);
      const selId = getTakeoffId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedTakeoff() should return the selected Entity', () => {
      const result = takeoffQuery.getSelectedTakeoff(storeState);
      const selId = getTakeoffId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = takeoffQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = takeoffQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getRunActive() should return the current 'runActive' storeState", () => {
      const result = takeoffQuery.getRunActive(storeState);

      expect(result).toBe(true);
    });

    it("getRunValid() should return the current 'runValid' storeState", () => {
      const result = takeoffQuery.getRunValid(storeState);

      expect(result).toBe(true);
    });

    it("getIsTicksheetCollapsed() should return the current 'isTicksheetCollapsed' storeState", () => {
      const result = takeoffQuery.getIsTicksheetCollapsed(storeState);

      expect(result).toBe(false);
    });

    it('getLuckinsTakeoffItems() should return list of unique takeoff items for UK estimates across all drawings', () => {
      const results = takeoffQuery.getLuckinsTakeoffItems(storeState);

      expect(results.length).toEqual(2);
    });

    it('getLuckinsTakeoffItems() should return an empty list if the estimate is not loaded', () => {
      const updatedState = {
        takeoff: {
          loaded: false,
        },
      };

      const result = takeoffQuery.getLuckinsTakeoffItems(updatedState);
      expect(result).toEqual([]);
    });
  });

  it('getCustomSizeCreated() should return the customSize', () => {
    const results = takeoffQuery.getCustomSizeCreated(storeState);
    expect(results.customSize).toBe('1');
  });

  it('getTakeoffDeleting() should return the takeoffDeleting', () => {
    const result = takeoffQuery.getTakeoffDeleting(storeState);
    expect(result).toBe(true);
  });

  it('getTakeoffSaving () should return the takeoffSaving', () => {
    const result = takeoffQuery.getTakeoffSaving(storeState);
    expect(result).toBe(true);
  });

  it('getAuditTrail () should return the auditTrail  list', () => {
    const results = takeoffQuery.getAuditTrail(storeState);
    expect(results).toEqual([]);
  });

  it('getActiveCanvasCommand() should return null if loaded is false', () => {
    const updatedState = storeState;
    updatedState.takeoff.loaded = false;
    updatedState.takeoff.activeCommand = <CanvasCommand>{
      command: COMMAND.cancelRun,
    };

    const results = takeoffQuery.getActiveCanvasCommand(updatedState);
    expect(results).toBeNull();
  });

  it('getActiveCanvasCommand() should return activeCommand if loaded is true', () => {
    const updatedState = storeState;
    updatedState.takeoff.loaded = true;

    const activeCommand = <CanvasCommand>{
      command: COMMAND.cancelRun,
    };
    updatedState.takeoff.activeCommand = activeCommand;

    const results = takeoffQuery.getActiveCanvasCommand(updatedState);
    expect(results).toBe(activeCommand);
  });

  it('getActiveCanvasCommandNewGraphical() should return activeCommand if loaded is true', () => {
    const updatedState = storeState;
    updatedState.takeoff.loaded = true;

    const activeCommand = <CanvasCommand>{
      command: COMMAND.cancelRun,
    };
    updatedState.takeoff.activeCommand = activeCommand;

    const results = takeoffQuery.getActiveCanvasCommandNewGraphical(updatedState);
    expect(results).toBe(activeCommand);
  });

  it('getActiveCanvasCommandNewGraphical() should return activeCommand if loaded is false', () => {
    const updatedState = storeState;
    updatedState.takeoff.loaded = false;

    const activeCommand = <CanvasCommand>{
      command: COMMAND.cancelRun,
    };
    updatedState.takeoff.activeCommand = activeCommand;

    const results = takeoffQuery.getActiveCanvasCommandNewGraphical(updatedState);
    expect(results).toBe(activeCommand);
  });
});
