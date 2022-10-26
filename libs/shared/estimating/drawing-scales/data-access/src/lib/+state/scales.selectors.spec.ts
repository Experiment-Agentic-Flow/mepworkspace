import { scalesQuery } from './scales.selectors';

describe('Scales Selectors', () => {
  let storeState, storeNotLoaded;
  beforeEach(() => {
    storeState = {
      scales: {
        scales: [{ id: '12345', name: 'test', screenLength: 0, drawingLength: 0 }],
        scalesLoaded: true,
        createSuccess: true,
        error: false,
        createError: false,
        isSavingScale: false,
        popupVisible: false,
        selectedScaleId: 'test-id',
      },
    };
    storeNotLoaded = {
      scales: {
        scales: null,
        scalesLoaded: false,
        createSuccess: false,
        error: true,
        createError: false,
        isSavingScale: false,
        popupVisible: false,
        selectedScaleId: null,
      },
    };
  });

  describe('Scales Selectors', () => {
    it('isScalesLoaded() should return the true when loading', () => {
      const result = scalesQuery.isScalesLoaded(storeState);
      expect(result).toEqual(true);
    });

    it('getScales() should return the scales template', () => {
      const result = scalesQuery.getScales(storeState);
      expect(result).toEqual([{ id: '12345', name: 'test', screenLength: 0, drawingLength: 0 }]);
    });

    it('createdScale() should return the true when loading', () => {
      const result = scalesQuery.createdScale(storeState);
      expect(result).toEqual(true);
    });

    it('createdScale() should return the true when storeNotLoaded', () => {
      const result = scalesQuery.createdScale(storeNotLoaded);
      expect(result).toEqual(false);
    });

    it('isSavingScale() should return the true when set', () => {
      storeState = {
        scales: {
          scales: { test: '12345' },
          scalesLoaded: true,
          createSuccess: true,
          error: false,
          createError: false,
          isSavingScale: true,
          popupVisible: false,
        },
      };
      const result = scalesQuery.isSavingScale(storeState);
      expect(result).toEqual(true);
    });

    it('isPopupVisible() should return the true when set', () => {
      storeState = {
        scales: {
          scales: { test: '12345' },
          scalesLoaded: true,
          createSuccess: true,
          error: false,
          createError: false,
          isSavingScale: false,
          popupVisible: true,
        },
      };
      const result = scalesQuery.isPopupVisible(storeState);
      expect(result).toEqual(true);
    });

    it('disableDeleteScale() should return the false when selectedScaleId not null', () => {
      const result = scalesQuery.disableDeleteScale(storeState);
      expect(result).toEqual(false);
    });

    it('getSelectedScaleId() should return selectedScaleId', () => {
      const result = scalesQuery.getSelectedScaleId(storeState);
      expect(result).toEqual('test-id');
    });
  });
});
