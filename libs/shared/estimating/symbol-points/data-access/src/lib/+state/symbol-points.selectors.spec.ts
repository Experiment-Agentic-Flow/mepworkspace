import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { symbolPointsQuery } from './symbol-points.selectors';

describe('SymbolPoints Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSymbolPointsId = (it) => it['id'];

  let state;
  let stateNotLoaded;
  const symbolPoints: SymbolPoint[] = [
    {
      id: '1',
      name: 'primary',
      tags: [],
      url: '',
      fileType: '',
    },
  ];
  beforeEach(() => {
    state = {
      symbolPoints: {
        symbolPoints: symbolPoints,
        loaded: true,
        selectedSymbolPointIds: ['1', '2'],
        loadedSelectedSymbolPointIds: true,
        loadedupdatedSymbolPointIds: true,
      },
    };
    stateNotLoaded = {
      symbolPoints: {
        symbolPoints: null,
        loaded: false,
        selectedSymbolPointIds: null,
        loadedSelectedSymbolPointIds: false,
        loadedupdatedSymbolPointIds: false,
      },
    };
  });

  describe('SymbolPoints Selectors', () => {
    it('getSymbolPoints should return all symbolPoints', () => {
      const result = symbolPointsQuery.getSymbolPoints(state);
      expect(result).toEqual([{ id: '1', name: 'primary', tags: [], url: '', fileType: '' }]);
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
      const expected = [
        {
          id: '1',
          name: 'primary',
          tags: [],
          url: '',
          fileType: '',
        },
      ];
      expect(result).toEqual(expected);
    });
  });
});
