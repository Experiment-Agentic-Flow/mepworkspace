import { Estimate, EstimatesState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';

describe('Estimates Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getEstimatesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createEstimates = (id: string, //uniqueid
      name: string,
      createdDate: Date,
      modifiedDate: Date,
      isDeleted: boolean,
      systemOfMeasurement: string,
      projectId: string,
      estimateid: string,
      estimatorName: string,
      dueDate: Date,
      deletedDate: Date): Estimate => ({
      id,
      name: name || `name-${id}`, createdDate: createdDate, modifiedDate: modifiedDate,  isDeleted: isDeleted,systemOfMeasurement: systemOfMeasurement,
      projectId: projectId, estimateid: estimateid, estimatorName: estimatorName, 
      dueDate: dueDate,  
       deletedDate: deletedDate 
    });
    storeState = {
      estimates: {
        estimateList: [
          createEstimates('PRODUCT-AAA', 'name', new Date(), new Date(), false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date(), new Date()),
          createEstimates('PRODUCT-BBB', 'name', new Date(), new Date(), false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date(), new Date()),
          createEstimates('PRODUCT-CCC', 'name', new Date(), new Date(), false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date(), new Date()),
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
