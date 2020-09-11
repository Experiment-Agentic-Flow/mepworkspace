import { using } from 'jasmine-test-cases';
import { termsQuery } from './terms-of-service.selectors';
import { Terms } from '../models/terms.model';

describe('Terms of service Selectors', () => {
  describe('getTermsDownloadUrl', () => {
    using
      .cases([<Terms>{ downloadUrl: 'http://test-downloadUrl' }, 'http://test-downloadUrl'], [<Terms>null, ''])
      .it('should return download url for term', (terms, expectedResult) => {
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
    using
      .cases(
        [<Terms>null, false],
        [<Terms>{ downloadUrl: null }, false],
        [<Terms>{ downloadUrl: '' }, false],
        [<Terms>{ downloadUrl: 'http://test-downloadUrl' }, true]
      )
      .it('should return if term is loaded', (terms, expectedResult) => {
        const storeState = {
          terms: {
            termsOfService: terms
          }
        };
        const result = termsQuery.isTermsLoaded(storeState);
        expect(result).toEqual(expectedResult);
      });
  });
});
