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

    expect(result.termsOfService).toEqual(terms);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = reducer(undefined, action);

    expect(result).toBe(initialState);
  });

  it('should set termsAccepted to true on acceptedTermsSuccess', () => {
    const previousState: TermsState = <any>{
      termsAccepted: false
    };

    const action = TermsActions.acceptedTermsSuccess();
    const result: TermsState = termsReducer(previousState, action);

    expect(result.termsAccepted).toEqual(true);
  });

  it('should set termsAccepted to true on userHasAcceptedTerms', () => {
    const previousState: TermsState = <any>{
      termsAccepted: false
    };

    const action = TermsActions.userHasAcceptedTerms();
    const result: TermsState = termsReducer(previousState, action);

    expect(result.termsAccepted).toEqual(true);
  });
});
