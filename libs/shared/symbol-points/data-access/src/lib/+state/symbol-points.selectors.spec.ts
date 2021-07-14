import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
import { SymbolPointsEntity } from './symbol-points.models';
import {  symbolPointsAdapter, initialState } from './symbol-points.reducer';
import { symbolPointsQuery } from './symbol-points.selectors';
describe('SymbolPoints Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSymbolPointsId = (it) => it['id'];
  const createSymbolPointsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SymbolPointsEntity);

  let state;
  let stateNotLoaded;
  let symbolPoints: SymbolPoint[] = [{
    id: '1',
    name: 'primary', 
    tags: [],
    url: '',
    fileType: ''
  }]
  beforeEach(() => {
    state = {
      symbolPoints: {
        symbolPoints: symbolPoints,
        loaded: true
      }
    };
    stateNotLoaded = {
      symbolPoints: {
        symbolPoints: null,
        loaded: false
      }
    }
  });

  describe('SymbolPoints Selectors', () => {
    it('getSymbolPoints should return all symbolPoints', () => {
      const result = symbolPointsQuery.getSymbolPoints(state);
      expect(result).toEqual([{ id: '1',name: 'primary', tags: [],url: '',fileType: ''}]);
    });

    it('should call getSymbolPoints when all symbol points are null or undefined', () => {
      const result = symbolPointsQuery.getSymbolPoints(stateNotLoaded);
      expect(result).toBeNull();
    })
    it('getSymbolPointsLoaded should return status as true if all symbol points loaded', ()=> {
      const result = symbolPointsQuery.getSymbolPointsLoaded(state);
      expect(result).toBeTruthy();
    });
    it('should call getSymbolPointsLoaded when all symbol points null and loaded is false', ()=> {
      const result = symbolPointsQuery.getSymbolPointsLoaded(stateNotLoaded);
      expect(result).toBeFalsy();
    })
  });

});
