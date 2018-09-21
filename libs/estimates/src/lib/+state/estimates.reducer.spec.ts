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
    createEstimates = (id: string, name = '', estimateid= '', estimatorname= '', 
    estimateduedate = new Date(), systemOfMeasurement= 'Imperial (feet, inches)', isDeleted= false, projectId= '', createdDate=new Date(), modifiedDate= new Date(), estimateSoftDeleteDate= new Date()): Estimate => ({
      id,
      name: name || `name-${id}`, estimateid: '', estimatorName: '', 
      estimateDueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date(),estimateSoftDeleteDate: new Date() 
    });
  });

  describe('valid Estimates actions ', () => {
    it('should return set the list of known Estimates', () => {
      const estimatess = [
        createEstimates('PRODUCT-AAA'),
        createEstimates('PRODUCT-zzz')
      ];
      const action = new EstimatesLoaded(estimatess);
      const result: EstimatesState = estimatesReducer(initialState, action);
      const selId: string = getEstimatesId(result.estimateList[1]);

      expect(result.loaded).toBe(true);
      expect(result.estimateList.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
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
