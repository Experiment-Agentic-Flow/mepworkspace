import { estimatesQuery } from './estimates.selectors';
import { MEPEstimateDto } from '../models/dto/estimate';
import { EstimateError } from '../models/model';

describe('Estimates Selectors', () => {

  let storeState;

  const createEstimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true,
    projectId: string
  ): MEPEstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted,
    projectId
  });

  beforeEach(() => {
    storeState = {
      estimates: {
        list: [createEstimate('1', 'test', 'ABC', new Date(), new Date(), 'something', false, '1'), createEstimate('2', 'test 1', 'XYZ', new Date(), new Date(), 'something', false, '2')],
        error: new EstimateError('add', 'error'),
        loaded: true,
        selectedEstimate: undefined,
        createdEstimateId: undefined,
        deletedEstimateId: undefined
      }
    };
  });

  it('getAllEstimate() should return the list of Units', () => {
    let results = estimatesQuery.getAllEstimates(storeState);

    expect(results.length).toBe(2);

    storeState = {
      estimates: {
        ...storeState.estimates,
        loaded: false
      }
    }
    results = estimatesQuery.getAllEstimates(storeState);

    expect(results.length).toBe(0);
  });

  it("getLoaded() should return the current 'loaded' status", () => {
    const result = estimatesQuery.getLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = estimatesQuery.getError(storeState);

    expect(result.type).toBe('add');
    expect(result.message).toBe('error');
  });

  it("getCreatedEstimateId() should return the current 'error' storeState", () => {
    let result = estimatesQuery.getCreatedEstimateId(storeState);
    expect(result).toBeUndefined();

    storeState ={
      estimates:{
        ...storeState.estimates,
        createdEstimateId: '1'
      }
    }

    result = estimatesQuery.getCreatedEstimateId(storeState);
    expect(result).toBe('1');
  });

  it("getSelectedEstimate() should return the current 'error' storeState", () => {
    const estimate = createEstimate('1', 'test 2', 'DEF', new Date(), new Date(), 'something', false, '3');
    let result = estimatesQuery.getSelectedEstimate(storeState);
    expect(result).toBeUndefined();

    storeState ={
      estimates:{
        ...storeState.estimates,
        selectedEstimate: estimate
      }
    }

    result = estimatesQuery.getSelectedEstimate(storeState);
    expect(result).toBe(estimate);
  });

  it("getDeletedEstimateId() should return the current 'error' storeState", () => {
    let result = estimatesQuery.getDeletedEstimateId(storeState);
    expect(result).toBeUndefined();

    storeState ={
      estimates:{
        ...storeState.estimates,
        deletedEstimateId: '1'
      }
    }

    result = estimatesQuery.getDeletedEstimateId(storeState);
    expect(result).toBe('1');
  });
});
