import { TestBed } from '@angular/core/testing';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountFacade } from '../+state/autocount.facade';
import { AutocountApiService } from './autocount-api.service';

describe('AutocountApiService', () => {
  let autocountFacade: AutocountFacade;

  beforeEach(() => {
    autocountFacade = MockService(AutocountFacade, {
      activeContext$: of({ type: AutocountContextType.None } as AutocountContext),
      pendingAIDetections$: of([{ drawingUrl: 'drawingUrl_1', categories: ['category1', 'category2'] }]),
      doneAIDetections$: of([{ drawingUrl: 'drawingUrl_2', categories: ['category3', 'category4'] }]),
    });

    TestBed.configureTestingModule({
      providers: [AutocountApiService, { provide: AutocountFacade, useValue: autocountFacade }],
    });
  });

  describe('activeContext$', () => {
    it('should be activeContext$ from AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      expect(api.activeContext$).toBe(autocountFacade.activeContext$);
    });
  });

  describe('runAIForSelectedDrawings', () => {
    it('should call runAIForSelectedDrawings on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const estimateId = 'estimateId';
      const drawingsUrl = ['drawingsPngPath'];
      const categories = ['categories1'];

      spyOn(autocountFacade, 'runAIForSelectedDrawings');

      api.runAIForSelectedDrawings(estimateId, drawingsUrl, categories);

      expect(autocountFacade.runAIForSelectedDrawings).toHaveBeenCalledWith(estimateId, drawingsUrl, categories);
    });
  });

  describe('loadDoneAIDetectionsForEstimate', () => {
    it('should call loadDoneAIDetectionsForEstimate on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const estimateId = 'estimateId';

      spyOn(autocountFacade, 'loadDoneAIDetectionsForEstimate');

      api.loadDoneAIDetectionsForEstimate(estimateId);

      expect(autocountFacade.loadDoneAIDetectionsForEstimate).toHaveBeenCalledWith(estimateId);
    });
  });

  describe('pendingAIDetections$', () => {
    it('should be pendingAIDetections$ from AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      expect(api.pendingAIDetections$).toBe(autocountFacade.pendingAIDetections$);
    });
  });

  describe('doneAIDetections$', () => {
    it('should be doneAIDetections$ from AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      expect(api.doneAIDetections$).toBe(autocountFacade.doneAIDetections$);
    });
  });

  describe('toggleAddingMissedSymbols', () => {
    it('should call toggleAddingMissedSymbols on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      spyOn(autocountFacade, 'toggleAddingMissedSymbols');

      api.toggleAddingMissedSymbols();

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
    });
  });

  describe('pendingMissedSymbolsChanged', () => {
    it('should call pendingMissedSymbolsChanged on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const missedSymbolsPatternCoords = [{ x: 1, y: 2 }];

      spyOn(autocountFacade, 'pendingMissedSymbolsChanged');

      api.pendingMissedSymbolsChanged(missedSymbolsPatternCoords);

      expect(autocountFacade.pendingMissedSymbolsChanged).toHaveBeenCalledWith(missedSymbolsPatternCoords);
    });
  });

  describe('updateSelectedMatches', () => {
    it('should call updateSelectedMatches on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const selectedMatches = [{ searchId: '1', className: 'test', selected: true }];

      spyOn(autocountFacade, 'updateSelectedMatches');

      api.updateSelectedMatches(selectedMatches);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('drawPrimarySearch', () => {
    it('should call drawPrimarySearch on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      spyOn(autocountFacade, 'drawPrimarySearch');

      api.drawPrimarySearch();

      expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
    });
  });

  describe('toggleListingResults()', () => {
    it('should call toggleListingResults on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      spyOn(autocountFacade, 'toggleListingResults');

      api.toggleListingResults();

      expect(autocountFacade.toggleListingResults).toHaveBeenCalled();
    });
  });
});
