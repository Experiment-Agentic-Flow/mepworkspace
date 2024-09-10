import { termsQuery } from './terms-of-service.selectors';
import { Terms } from '../models/terms.model';

describe('Terms of service Selectors', () => {
  describe('getTermsDownloadUrl', () => {
    test.each([
      [<Terms>{ downloadUrl: 'http://test-downloadUrl' }, 'http://test-downloadUrl'],
      [<Terms>null, ''],
    ])('should return download url for term', (terms, expectedResult) => {
          const storeState = {
          terms: {
            termsOfService: terms
          }
        };
        const result = termsQuery.getTermsDownloadUrl(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  describe('isTermsLoaded', () => {
    test.each([
      [<Terms>null, false],
      [<Terms>{ downloadUrl: null }, false],
      [<Terms>{ downloadUrl: '' }, false],
      [<Terms>{ downloadUrl: 'http://test-downloadUrl' }, true]
    ])('should return if term is loaded', (terms, expectedResult) => {
        const storeState = {
          terms: {
            termsOfService: terms
          }
        };
        const result = termsQuery.isTermsLoaded(storeState);
        expect(result).toEqual(expectedResult);
      });
  });

  it('should return the terms of service', () => {
    const expectedResult: Terms = <any>{
      id: 'id',
      productSku: 'sku'
    };
    const storeState = {
      terms: {
        termsOfService: expectedResult
      }
    };
    const result = termsQuery.getTermsOfService(storeState);
    expect(result).toEqual(expectedResult);
  });

  it('should return if the terms of service were accepted', () => {
    const storeState = {
      terms: {
        termsAccepted: true
      }
    };
    const result = termsQuery.getTermsAcceptedStatus(storeState);
    expect(result).toEqual(true);
  });
});
