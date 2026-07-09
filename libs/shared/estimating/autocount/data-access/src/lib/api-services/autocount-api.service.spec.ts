import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AISymbol,
  AISymbolsPatch,
  AutocountContext,
  AutocountContextType,
  AutocountReviewPanelData,
  MatchExtended,
  PatternSearchArea,
  PatternSymbolCategory,
  ResultsToDraw,
} from '@hcworkspace/shared/estimating/autocount/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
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
      AISymbols: signal<AISymbol[]>([]),
      reviewPanelData: signal(null),
    });
    spyOnAllFunctions(autocountFacade);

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

  describe('runAIForSelectedDrawingsV2', () => {
    it('should call runAIForSelectedDrawingsV2 on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const estimateId = 'estimateId';
      const drawingsUrls = [{ pngDrawingUrl: 'drawingsPngPath', pdfDrawingUrl: 'pdfDrawingPath' }];
      const categories = ['categories1'];
      const scheduleItems = [{ key: 'schedule1', category: PatternSymbolCategory.LightingFixtures }];

      api.runAIForSelectedDrawingsV2(estimateId, drawingsUrls, categories, scheduleItems);

      expect(autocountFacade.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        estimateId,
        drawingsUrls,
        categories,
        scheduleItems
      );
    });
  });

  describe('loadDoneAIDetectionsForEstimate', () => {
    it('should call loadDoneAIDetectionsForEstimate on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const estimateId = 'estimateId';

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

      api.toggleAddingMissedSymbols();

      expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
    });
  });

  describe('pendingMissedSymbolsChanged', () => {
    it('should call pendingMissedSymbolsChanged on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const missedSymbolsPatternCoords = [{ x: 1, y: 2 }];

      api.pendingMissedSymbolsChanged(missedSymbolsPatternCoords);

      expect(autocountFacade.pendingMissedSymbolsChanged).toHaveBeenCalledWith(missedSymbolsPatternCoords);
    });
  });

  describe('updateSelectedMatches', () => {
    it('should call updateSelectedMatches on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const selectedMatches = [{ searchId: '1', className: 'test', selected: true }];

      api.updateSelectedMatches(selectedMatches);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('drawPrimarySearch', () => {
    it('should call drawPrimarySearch on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      api.drawPrimarySearch();

      expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
    });
  });

  describe('toggleListingResults()', () => {
    it('should call toggleListingResults on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      api.toggleListingResults();

      expect(autocountFacade.toggleListingResults).toHaveBeenCalled();
    });
  });

  describe('definePrimarySearch', () => {
    it('should call definePrimarySearch on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const area = { patternHeight: 1, patternWidth: 2, patternX: 100, patternY: 200 } as PatternSearchArea;

      api.definePrimarySearch(area);

      expect(autocountFacade.definePrimarySearch).toHaveBeenCalledWith(area);
    });
  });

  describe('defineSecondarySearch', () => {
    it('should call defineSecondarySearch on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      const area = { patternHeight: 1, patternWidth: 2, patternX: 100, patternY: 200 } as PatternSearchArea;

      api.defineSecondarySearch(area);

      expect(autocountFacade.defineSecondarySearch).toHaveBeenCalledWith(area);
    });
  });

  describe('AISymbols', () => {
    it('should be AISymbols from AutocountFacade', () => {
      const AISymbols: AISymbol[] = [
        { id: 'symbol1', name: 'symbol1', category: PatternSymbolCategory.Communications, iconUrl: 'iconUrl1' },
        { id: 'symbol2', name: 'symbol2', category: PatternSymbolCategory.FireAlarm, iconUrl: 'iconUrl2' },
      ];

      jest.spyOn(autocountFacade, 'AISymbols').mockImplementation(signal(AISymbols));

      const api = TestBed.inject(AutocountApiService);
      expect(api.AISymbols()).toBe(autocountFacade.AISymbols());
    });
  });

  describe('loadAISymbols', () => {
    it('should call loadAISymbols on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      api.loadAISymbols();
      expect(autocountFacade.loadAISymbols).toHaveBeenCalled();
    });
  });

  describe('deleteAISymbols', () => {
    it('should call deleteAISymbols on AutocountFacade with symbolIds', () => {
      const api = TestBed.inject(AutocountApiService);
      const symbolIds = ['symbolId1', 'symbolId2'];
      api.deleteAISymbols(symbolIds);
      expect(autocountFacade.deleteAISymbols).toHaveBeenCalledWith(symbolIds);
    });
  });

  describe('patchAISymbols', () => {
    it('should call patchAISymbols on AutocountFacade with aiSymbolsPatch', () => {
      const api = TestBed.inject(AutocountApiService);
      const aiSymbolsPatch: AISymbolsPatch = {
        symbolsIds: ['symbolId1', 'symbolId2'],
        category: PatternSymbolCategory.FireAlarm,
      };

      api.patchAISymbols(aiSymbolsPatch);

      expect(autocountFacade.patchAISymbols).toHaveBeenCalledWith(aiSymbolsPatch);
    });
  });

  describe('loadAISymbolCategories', () => {
    it('should call loadAISymbolCategories on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      api.loadAISymbolCategories();
      expect(autocountFacade.loadAISymbolCategories).toHaveBeenCalled();
    });
  });

  describe('drawAndSaveSearchResults', () => {
    it('should call drawAndSaveSearchResults on AutocountFacade with resultsToDraw', () => {
      const api = TestBed.inject(AutocountApiService);
      const resultsToDraw: ResultsToDraw = {
        searchId: 'search-1',
        matches: [{ className: 'match1' } as MatchExtended],
        addingMissedSymbols: false,
      };

      api.drawAndSaveSearchResults(resultsToDraw);

      expect(autocountFacade.drawAndSaveSearchResults).toHaveBeenCalledWith(resultsToDraw);
    });
  });

  describe('registerReviewPanelTemplate', () => {
    it('should call registerReviewPanelTemplate on AutocountFacade with data', () => {
      const api = TestBed.inject(AutocountApiService);
      const data: AutocountReviewPanelData = {
        templateRef: null,
        onDrawAndClose: jest.fn(),
        onDrawAndContinue: jest.fn(),
      };

      api.registerReviewPanelTemplate(data);

      expect(autocountFacade.registerReviewPanelTemplate).toHaveBeenCalledWith(data);
    });
  });

  describe('closeContext', () => {
    it('should call closeContext on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      api.closeContext();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });

  describe('clearReviewPanelTemplate', () => {
    it('should call clearReviewPanelTemplate on AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);

      api.clearReviewPanelTemplate();

      expect(autocountFacade.clearReviewPanelTemplate).toHaveBeenCalled();
    });
  });

  describe('reviewPanelData', () => {
    it('should be reviewPanelData from AutocountFacade', () => {
      const api = TestBed.inject(AutocountApiService);
      expect(api.reviewPanelData).toBe(autocountFacade.reviewPanelData);
    });
  });
});
