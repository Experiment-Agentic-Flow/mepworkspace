import { EstimatesLoaded } from './estimates.actions';
import {
  EstimatesState,
  Estimate,
  initialState,
  estimatesReducer
} from './estimates.reducer';

describe('Estimates Reducer', () => {
  const getEstimatesId = it => it['id'];
  let createEstimates;

  beforeEach(() => {
     createEstimates = (id: string, //uniqueid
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
    
  });


  describe('valid Estimates actions ', () => {
    it('should return set the list of known Estimates', () => {
      const estimatess = [
        createEstimates('PRODUCT-AAA', 'name', new Date(), new Date(), false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date(), new Date()),
        createEstimates('PRODUCT-BBB', 'name', new Date(), new Date(), false,'systemOfMeasurement', 'projectId', 'estimateid', 'estimatorname', new Date(), new Date())
      ];
      const action = new EstimatesLoaded(estimatess);
      const result: EstimatesState = estimatesReducer(initialState, action);
      const selId: string = getEstimatesId(result.estimateList[1]);

      expect(result.loaded).toBe(true);
      expect(result.estimateList.length).toBe(2);
      expect(selId).toBe('PRODUCT-BBB');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = estimatesReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
