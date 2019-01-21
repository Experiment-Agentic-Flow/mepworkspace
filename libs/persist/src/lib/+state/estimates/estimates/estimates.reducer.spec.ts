import { EstimatesLoaded } from './estimates.actions';
import {
  EstimatesState,
  Estimate,
  initialStateEst,
  estimatesReducer
} from './estimates.reducer';

describe('Estimates Reducer', () => {
  const getEstimatesId = it => it['id'];
  let createEstimates;

  beforeEach(() => {
     createEstimates = (id: string, //uniqueid
      name: string,
      isDeleted: boolean,
      systemOfMeasurement: string,
      projectId: string,
      estimateid: string,
      estimatorName: string,
      dueDate: Date ): Estimate => ({
      id,
      name: name || `name-${id}`, isDeleted: isDeleted,systemOfMeasurement: systemOfMeasurement,
      projectId: projectId, estimateid: estimateid, estimatorName: estimatorName, 
      dueDate: dueDate,
      createdDate: new Date()
    });
    
  });


  describe('valid Estimates actions ', () => {
    it('should return set the list of known Estimates', () => {
      const estimatess = [
        createEstimates('PRODUCT-AAA', 'name', false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date()),
        createEstimates('PRODUCT-BBB', 'name', false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date())
      ];
      const action = new EstimatesLoaded(estimatess);
      const result: EstimatesState = estimatesReducer(initialStateEst, action);
      const selId: string = getEstimatesId(result.estimateList[1]);

      expect(result.loaded).toBe(true);
      expect(result.estimateList.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = estimatesReducer(initialStateEst, action);

      expect(result).toBe(initialStateEst);
    });
  });
});
