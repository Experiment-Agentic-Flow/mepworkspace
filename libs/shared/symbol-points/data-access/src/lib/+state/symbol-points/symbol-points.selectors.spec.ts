import { SymbolPointsEntity } from './symbol-points.models';
import {  symbolPointsAdapter, initialState } from './symbol-points.reducer';
import {symbolPointsQuery} from './symbol-points.selectors';
import { SymbolPoint} from './symbol-points.models'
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
    it('getSymbolPointsStatus should return status as true if all symbol points loaded', ()=> {
      const result = symbolPointsQuery.getSymbolPointsStatus(state);
      expect(result).toBeTruthy();
    });
    it('should call getSymbolPointsStatus when all symbol points null and loaded is false', ()=> {
      const result = symbolPointsQuery.getSymbolPointsStatus(stateNotLoaded);
      expect(result).toBeFalsy();
    })
  });

});
