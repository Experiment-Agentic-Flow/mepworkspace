import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { symbolPointsQuery } from './symbol-points.selectors';

describe('SymbolPoints Selectors', () => {
  let state;
  let stateNotLoaded;
  const symbolPoints: SymbolPoint[] = [
    { id: '1', name: 'primary', tags: [], url: '', fileType: '', isDefault: false },
    { id: '5', name: 'default symbol point', tags: [], url: '', fileType: '', isDefault: true },
    { id: '4', name: 'company symbol point', tags: [], url: '', fileType: '', isDefault: false },
  ];
  beforeEach(() => {
    state = {
      symbolPoints: {
        symbolPoints: symbolPoints,
        loaded: true,
        selectedSymbolPointIds: ['1', '2'],
        loadedSelectedSymbolPointIds: true,
        loadedUpdatedSymbolPointIds: true,

        companySelectedSymbolPointIds: ['3', '4'],
        companySelectedDefaultSymbolPointIds: ['5', '6'],
        loadedCompanySelectedSymbolPointIds: false,
        savedCompanySymbolPointIds: false,
      },
    };
    stateNotLoaded = {
      symbolPoints: {
        symbolPoints: null,
        loaded: false,
        selectedSymbolPointIds: null,
        loadedSelectedSymbolPointIds: false,
        loadedUpdatedSymbolPointIds: false,
      },
    };
  });

  describe('SymbolPoints Selectors', () => {
    it('getSymbolPoints should return all symbolPoints', () => {
      const result = symbolPointsQuery.getSymbolPoints(state);
      expect(result).toEqual([
        { id: '1', name: 'primary', tags: [], url: '', fileType: '', isDefault: false },
        { id: '5', name: 'default symbol point', tags: [], url: '', fileType: '', isDefault: true },
        { id: '4', name: 'company symbol point', tags: [], url: '', fileType: '', isDefault: false },
      ]);
    });

    it('should call getSymbolPoints when all symbol points are null or undefined', () => {
      const result = symbolPointsQuery.getSymbolPoints(stateNotLoaded);
      expect(result).toBeNull();
    });
    it('getSymbolPointsLoaded should return status as true if all symbol points loaded', () => {
      const result = symbolPointsQuery.getSymbolPointsLoaded(state);
      expect(result).toBeTruthy();
    });
    it('should call getSymbolPointsLoaded when all symbol points null and loaded is false', () => {
      const result = symbolPointsQuery.getSymbolPointsLoaded(stateNotLoaded);
      expect(result).toBeFalsy();
    });
    it('getSelectedSymbolPointIds should return all selected symbol IDs', () => {
      const result = symbolPointsQuery.getSelectedSymbolPointIds(state);
      expect(result).toEqual(['1', '2']);
    });

    it('should call getSelectedSymbolPointIds when all selected symbol IDs are null or undefined', () => {
      const result = symbolPointsQuery.getSelectedSymbolPointIds(stateNotLoaded);
      expect(result).toBeNull();
    });

    it('getSelectedSymbolPointIdsStatus should return true', () => {
      const result = symbolPointsQuery.getSelectedSymbolPointIdsStatus(state);
      expect(result).toEqual(true);
    });

    it('updatedSymbolPointIdsStatus should return true', () => {
      const result = symbolPointsQuery.updatedSymbolPointIdsStatus(state);
      expect(result).toEqual(true);
    });

    it('updatedSymbolPointIds should return all updated symbol IDs', () => {
      const result = symbolPointsQuery.updatedSymbolPointIds(state);
      expect(result).toEqual(['1', '2']);
    });

    it('should call updatedSymbolPointIds when all updated symbol IDs are null or undefined', () => {
      const result = symbolPointsQuery.updatedSymbolPointIds(stateNotLoaded);
      expect(result).toBeNull();
    });

    it('getSelectedSymbolPoints should return selected symbol points ', () => {
      const result = symbolPointsQuery.getSelectedSymbolPoints(state);
      const expected = [{ id: '1', name: 'primary', tags: [], url: '', fileType: '', isDefault: false }];
      expect(result).toEqual(expected);
    });

    it('getCompanySelectedSymbolPointIds should return company selected symbol point IDs', () => {
      const result = symbolPointsQuery.getCompanySelectedSymbolPointIds(state);
      expect(result).toEqual(['3', '4']);
    });

    it('getCompanySelectedDefaultSymbolPointIds should return company selected default symbol point IDs', () => {
      const result = symbolPointsQuery.getCompanySelectedDefaultSymbolPointIds(state);
      expect(result).toEqual(['5', '6']);
    });

    it('getCompanyAllSelectedSymbolPointIds should return company all selected symbol point IDs', () => {
      const result = symbolPointsQuery.getCompanyAllSelectedSymbolPointIds(state);
      expect(result).toEqual(['5', '6', '3', '4']);
    });

    it('getCompanyAllSelectedSymbolPoints should return company all selected symbol points', () => {
      const result = symbolPointsQuery.getCompanyAllSelectedSymbolPoints(state);
      const expected = [
        { id: '5', name: 'default symbol point', tags: [], url: '', fileType: '', isDefault: true },
        { id: '4', name: 'company symbol point', tags: [], url: '', fileType: '', isDefault: false },
      ];
      expect(result).toEqual(expected);
    });
  });
});
