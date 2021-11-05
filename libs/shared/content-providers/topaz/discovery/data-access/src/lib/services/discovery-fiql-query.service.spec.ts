import { waitForAsync, TestBed } from '@angular/core/testing';
import { DiscoveryFiqlQueryService } from '../..';
import { FiqlComparison } from './discovery-fiql-query.service';

describe('DiscoveryFiqlQueryService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [DiscoveryFiqlQueryService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DiscoveryFiqlQueryService);
    expect(subject).toBeTruthy();
  });

  describe('getDiscoverySearchString', () => {
    it('should be return an empty string if the searchValue is falsy or string is whitespace', () => {
      const subject = TestBed.inject(DiscoveryFiqlQueryService);

      const searchStringNull = subject.getDiscoverySearchString(FiqlComparison.textSearchAnd, null);
      expect(searchStringNull).toEqual('');

      const searchStringEmpty = subject.getDiscoverySearchString(FiqlComparison.textSearchAnd, '');
      expect(searchStringEmpty).toEqual('');

      const searchStringWhiteSpace = subject.getDiscoverySearchString(FiqlComparison.textSearchAnd, '          ');
      expect(searchStringWhiteSpace).toEqual('');
    });

    it('should trim white space from teh start and end of the string and  return a list of words seperated by AND if the operationType is textSearchAnd ', () => {
      const subject = TestBed.inject(DiscoveryFiqlQueryService);

      const searchStringNull = subject.getDiscoverySearchString(
        FiqlComparison.textSearchAnd,
        '       lots of search words for and test with space        '
      );
      expect(searchStringNull).toEqual('lots AND of AND search AND words AND for AND and AND test AND with AND space');
    });

    it('should trim any extra white space between words and  return a list of words seperated by AND if the operationType is textSearchAnd ', () => {
      const subject = TestBed.inject(DiscoveryFiqlQueryService);

      const searchStringNull = subject.getDiscoverySearchString(
        FiqlComparison.textSearchAnd,
        '       lots   of       search words     for and     test with       space        '
      );
      expect(searchStringNull).toEqual('lots AND of AND search AND words AND for AND and AND test AND with AND space');
    });

    it('should be return a list of words seperated by AND if the operationType is textSearchAnd and the search value is not blank or whitespace ', () => {
      const subject = TestBed.inject(DiscoveryFiqlQueryService);

      const searchStringNull = subject.getDiscoverySearchString(
        FiqlComparison.textSearchAnd,
        'lots of search words for and test'
      );
      expect(searchStringNull).toEqual('lots AND of AND search AND words AND for AND and AND test');
    });

    it('should be return a list of words seperated by OR if the operationType is textSearchOr and the search value is not blank or whitespace ', () => {
      const subject = TestBed.inject(DiscoveryFiqlQueryService);

      const searchStringNull = subject.getDiscoverySearchString(
        FiqlComparison.textSearchOr,
        'lots of search words for or test'
      );
      expect(searchStringNull).toEqual('lots OR of OR search OR words OR for OR or OR test');
    });

    it('should be return an empty string if operationType is neither textSearchOr or textSearchand and the search value is not blank or whitespace ', () => {
      const subject = TestBed.inject(DiscoveryFiqlQueryService);

      const searchStringNull = subject.getDiscoverySearchString(null, 'lots of search words for or test');
      expect(searchStringNull).toEqual('');
    });
  });
});
