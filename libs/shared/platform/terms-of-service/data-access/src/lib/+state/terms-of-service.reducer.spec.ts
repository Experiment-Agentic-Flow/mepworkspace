import { TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { Terms } from '../models/terms.model';
import * as TermsActions from './terms-of-service.actions';
import { TermsState, initialState, reducer, termsReducer } from './terms-of-service.reducer';

describe('TermsOfService Reducer', () => {
  it('should set termsOfService on loadTermsSuccess', () => {
    const previousState: TermsState = {
      termsOfService: null,
      termsAccepted: false,
    };

    const terms: Terms = {
      downloadUrl: 'downloadUrl',
      id: 'id',
      language: 'language',
      majorVersion: 0,
      minorVersion: 0,
      productSku: 'sku',
    };

    const action = TermsActions.loadTermsSuccess(terms);
    const result: TermsState = termsReducer(previousState, action);

    expect(result.termsOfService).toEqual(terms);
  });

  it('should return initialState when state undefined and action unknown', () => {
    const action = {} as any;
    const result = reducer(undefined, action);
    expect(result).toBe(initialState);
  });

  it('should set termsAccepted to true on acceptedTermsSuccess event', () => {
    const previousState: TermsState = {
      termsOfService: null,
      termsAccepted: false,
    };
    const action = TermsOfServiceEvents.acceptedTermsSuccess();
    const result: TermsState = termsReducer(previousState, action);
    expect(result.termsAccepted).toBe(true);
    expect(result).not.toBe(previousState);
  });

  it('should set termsAccepted to true on userHasAcceptedTerms event', () => {
    const previousState: TermsState = {
      termsOfService: null,
      termsAccepted: false,
    };
    const action = TermsOfServiceEvents.userHasAcceptedTerms();
    const result: TermsState = termsReducer(previousState, action);
    expect(result.termsAccepted).toBe(true);
  });

  it('should not mutate termsOfService when accepting terms', () => {
    const terms: Terms = {
      downloadUrl: 'downloadUrl',
      id: 'id',
      language: 'language',
      majorVersion: 0,
      minorVersion: 0,
      productSku: 'sku',
    };
    const previousState: TermsState = {
      termsOfService: terms,
      termsAccepted: false,
    };
    const result = termsReducer(previousState, TermsOfServiceEvents.acceptedTermsSuccess());
    expect(result.termsOfService).toBe(terms);
    expect(result.termsAccepted).toBe(true);
  });
});
