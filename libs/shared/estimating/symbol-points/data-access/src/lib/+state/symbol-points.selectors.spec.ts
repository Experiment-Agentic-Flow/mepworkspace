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
        allSymbolPoints: symbolPoints,
        selectedCompanySymbolPointIds: ['3', '4'],
        selectedDefaultSymbolPointIds: ['5', '6'],
      },
    };
    stateNotLoaded = {
      symbolPoints: {
        allSymbolPoints: null,
        selectedCompanySymbolPointIds: null,
        selectedDefaultSymbolPointIds: null,
      },
    };
  });

  describe('SymbolPoints Selectors', () => {
    it('getAllSymbolPoints should return all symbolPoints', () => {
      const result = symbolPointsQuery.getAllSymbolPoints(state);
      expect(result).toEqual([
        { id: '1', name: 'primary', tags: [], url: '', fileType: '', isDefault: false },
        { id: '5', name: 'default symbol point', tags: [], url: '', fileType: '', isDefault: true },
        { id: '4', name: 'company symbol point', tags: [], url: '', fileType: '', isDefault: false },
      ]);
    });

    it('should call getAllSymbolPoints when all symbol points are null or undefined', () => {
      const result = symbolPointsQuery.getAllSymbolPoints(stateNotLoaded);
      expect(result).toBeNull();
    });

    it('getSelectedCompanySymbolPointIds should return company selected symbol point IDs', () => {
      const result = symbolPointsQuery.getSelectedCompanySymbolPointIds(state);
      expect(result).toEqual(['3', '4']);
    });

    it('getSelectedDefaultSymbolPointIds should return company selected default symbol point IDs', () => {
      const result = symbolPointsQuery.getSelectedDefaultSymbolPointIds(state);
      expect(result).toEqual(['5', '6']);
    });

    it('getAllSelectedSymbolPointIds should return company all selected symbol point IDs', () => {
      const result = symbolPointsQuery.getAllSelectedSymbolPointIds(state);
      expect(result).toEqual(['5', '6', '3', '4']);
    });

    it('getAllSelectedSymbolPoints should return all company selected symbol points', () => {
      const result = symbolPointsQuery.getAllSelectedSymbolPoints(state);
      const expected = [
        { id: '5', name: 'default symbol point', tags: [], url: '', fileType: '', isDefault: true },
        { id: '4', name: 'company symbol point', tags: [], url: '', fileType: '', isDefault: false },
      ];
      expect(result).toEqual(expected);
    });
  });
});
