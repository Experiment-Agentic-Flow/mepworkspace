import { async, TestBed } from '@angular/core/testing';
import { TopazFiqlQueryService } from '../..';
import { FiqlComparison } from './topaz-fiql-query.service';


describe('TopazFiqlQueryService', () => {
    beforeEach(() => {
      
      TestBed.configureTestingModule({
        imports: [],
        providers: [
            TopazFiqlQueryService        
        ]
      })
    });
  
    it('should be created', () => {
      const subject = TestBed.get(TopazFiqlQueryService);
      expect(subject).toBeTruthy();
    });

    describe('getTopazSearchString', () => {
        it('should be return an empty string if the searchValue is falsy or string is whitespace', () => {
            const subject = TestBed.get(TopazFiqlQueryService);

            const searchStringNull = subject.getTopazSearchString(FiqlComparison.textSearchAnd, null);
            expect(searchStringNull).toEqual("");

            const searchStringEmpty = subject.getTopazSearchString(FiqlComparison.textSearchAnd, "");
            expect(searchStringEmpty).toEqual("");

            const searchStringWhiteSpace = subject.getTopazSearchString(FiqlComparison.textSearchAnd, "          ");
            expect(searchStringWhiteSpace).toEqual("");
          });  
          
          it('should trim white space from teh start and end of the string and  return a list of words seperated by AND if the operationType is textSearchAnd ', () => {
            const subject = TestBed.get(TopazFiqlQueryService);

            const searchStringNull = subject.getTopazSearchString(FiqlComparison.textSearchAnd, "       lots of search words for and test with space        ");
            expect(searchStringNull).toEqual("lots AND of AND search AND words AND for AND and AND test AND with AND space");           
          });

          it('should trim any extra white space between words and  return a list of words seperated by AND if the operationType is textSearchAnd ', () => {
            const subject = TestBed.get(TopazFiqlQueryService);

            const searchStringNull = subject.getTopazSearchString(FiqlComparison.textSearchAnd, 
                "       lots   of       search words     for and     test with       space        ");
            expect(searchStringNull).toEqual("lots AND of AND search AND words AND for AND and AND test AND with AND space");           
          });

          it('should be return a list of words seperated by AND if the operationType is textSearchAnd and the search value is not blank or whitespace ', () => {
            const subject = TestBed.get(TopazFiqlQueryService);

            const searchStringNull = subject.getTopazSearchString(FiqlComparison.textSearchAnd, "lots of search words for and test");
            expect(searchStringNull).toEqual("lots AND of AND search AND words AND for AND and AND test");           
          });

          it('should be return a list of words seperated by OR if the operationType is textSearchOr and the search value is not blank or whitespace ', () => {
            const subject = TestBed.get(TopazFiqlQueryService);

            const searchStringNull = subject.getTopazSearchString(FiqlComparison.textSearchOr, "lots of search words for or test");
            expect(searchStringNull).toEqual("lots OR of OR search OR words OR for OR or OR test");           
          });

          it('should be return an empty string if operationType is neither textSearchOr or textSearchand and the search value is not blank or whitespace ', () => {
            const subject = TestBed.get(TopazFiqlQueryService);

            const searchStringNull = subject.getTopazSearchString(null, "lots of search words for or test");
            expect(searchStringNull).toEqual("");           
          });

    });
});