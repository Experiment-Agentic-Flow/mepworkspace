import { Estimate, EstimatesState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';

describe('Estimates Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getEstimatesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createEstimates = (id: string, name = '', estimateid= '', estimatorname= '', 
    estimateduedate = new Date(), systemOfMeasurement= 'Imperial (feet, inches)', isDeleted= false, projectId= '', createdDate=new Date(), modifiedDate= new Date(), estimateSoftDeleteDate= new Date()): Estimate => ({
      id,
      name: name || `name-${id}`,estimateid: '', estimatorName: '', 
      estimateDueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date(),estimateSoftDeleteDate: new Date() 
    });
    storeState = {
      estimates: {
        list: [
          createEstimates('PRODUCT-AAA'),
          createEstimates('PRODUCT-BBB'),
          createEstimates('PRODUCT-CCC')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Estimates Selectors', () => {
    it('getAllEstimates() should return the list of Estimates', () => {
      const results = estimatesQuery.getAllEstimates(storeState);
      const selId = getEstimatesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedEstimates() should return the selected Entity', () => {
      const result = estimatesQuery.getSelectedEstimates(storeState);
      const selId = getEstimatesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = estimatesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = estimatesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
