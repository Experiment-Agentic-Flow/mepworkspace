import { TermsState, termsReducer, reducer, initialState } from './terms-of-service.reducer';
import * as TermsActions from './terms-of-service.actions';
import { Terms } from '../models/terms.model';

describe('TermsOfService Reducer', () => {
  it('should set termOfService on loadTermsSuccess', () => {
    const previousState: TermsState = <any>{
      termsOfService: null
    };

    const terms: Terms = {
      downloadUrl: 'downloadUrl',
      id: 'id',
      language: 'language',
      majorVersion: 0,
      minorVersion: 0,
      productSku: 'sku'
    };

    const action = TermsActions.loadTermsSuccess(terms);
    const result: TermsState = termsReducer(previousState, action);

    expect(result.termsOfService.downloadUrl).toEqual(terms.downloadUrl);
    expect(result.termsOfService.id).toEqual(terms.id);
    expect(result.termsOfService.language).toEqual(terms.language);
    expect(result.termsOfService.majorVersion).toEqual(terms.majorVersion);
    expect(result.termsOfService.minorVersion).toEqual(terms.minorVersion);
    expect(result.termsOfService.productSku).toEqual(terms.productSku);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });
});
