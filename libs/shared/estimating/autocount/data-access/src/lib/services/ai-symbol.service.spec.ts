import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AISymbol,
  AISymbolsPatch,
  CreateAISymbolsRequest,
  PatternSymbolCategory,
} from '@hcworkspace/shared/estimating/autocount/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { AISymbolService } from '../services/ai-symbol.service';

describe('AISymbolService', () => {
  let aiSymbolService: AISymbolService;
  let httpTestingController: HttpTestingController;

  const patternBaseUri = 'http://pattern.service/patternservice';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [provideHttpClientTesting(), AISymbolService, { provide: PATTERN_BASE_URI, useValue: patternBaseUri }],
    });

    aiSymbolService = TestBed.inject(AISymbolService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('createAISymbols', () => {
    it('should send a POST request to create AI symbols', () => {
      const requestPayload: CreateAISymbolsRequest = {
        className: 'TestSymbol',
        category: PatternSymbolCategory.Communications,
        drawingUrl: 'http://example.com/drawing',
        bBoxes: [
          { centerX: 10, centerY: 20, width: 30, height: 40 },
          { centerX: 50, centerY: 60, width: 70, height: 80 },
        ],
      };

      aiSymbolService.createAISymbols(requestPayload).subscribe((response) => {
        expect(response).toBeUndefined();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(requestPayload);
      req.flush(null);
    });

    it('should handle errors when creating AI symbols', () => {
      const requestPayload: CreateAISymbolsRequest = {
        className: 'TestSymbol',
        category: PatternSymbolCategory.Communications,
        drawingUrl: 'http://example.com/drawing',
        bBoxes: [
          { centerX: 10, centerY: 20, width: 30, height: 40 },
          { centerX: 50, centerY: 60, width: 70, height: 80 },
        ],
      };

      aiSymbolService.createAISymbols(requestPayload).subscribe(
        () => fail('Expected an error, but got a success response'),
        (error) => expect(error.status).toBe(500)
      );

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary`);
      expect(req.request.method).toBe('POST');
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('loadAISymbols', () => {
    it('should send a GET request to load AI symbols', () => {
      const mockResponse: AISymbol[] = [
        {
          id: '1',
          name: 'Symbol 1',
          category: PatternSymbolCategory.Communications,
          iconUrl: 'http://example.com/icon1',
        },
        { id: '2', name: 'Symbol 2', category: PatternSymbolCategory.FireAlarm, iconUrl: 'http://example.com/icon2' },
      ];

      aiSymbolService.loadAISymbols().subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary/list`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should handle errors when loading AI symbols', () => {
      aiSymbolService.loadAISymbols().subscribe(
        () => fail('Expected an error, but got a success response'),
        (error) => expect(error.status).toBe(500)
      );

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary/list`);
      expect(req.request.method).toBe('GET');
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('deleteAISymbols', () => {
    it('should send a DELETE request to delete AI symbols', () => {
      const symbolIdsToDelete = ['1', '2'];
      aiSymbolService.deleteAISymbols(symbolIdsToDelete).subscribe((response) => {
        expect(response).toBeTrue();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary`);
      expect(req.request.method).toBe('DELETE');
      expect(req.request.body).toEqual({ symbolIds: symbolIdsToDelete });
      req.flush(true);
    });

    it('should handle errors when deleting AI symbols', () => {
      const symbolIdsToDelete = ['1', '2'];
      aiSymbolService.deleteAISymbols(symbolIdsToDelete).subscribe(
        () => fail('Expected an error, but got a success response'),
        (error) => expect(error.status).toBe(500)
      );

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary`);
      expect(req.request.method).toBe('DELETE');
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('patchAISymbols', () => {
    it('should send a PATCH request to patch AI symbols', () => {
      const aiSymbolsPatch: AISymbolsPatch = {
        symbolsIds: ['1', '2'],
        category: PatternSymbolCategory.FireAlarm,
      };
      const mockResponse: AISymbol[] = [
        {
          id: '1',
          name: 'Updated Symbol 1',
          category: PatternSymbolCategory.FireAlarm,
          iconUrl: 'http://example.com/icon1',
        },
      ];

      aiSymbolService.patchAISymbols(aiSymbolsPatch).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(aiSymbolsPatch);
      req.flush(mockResponse);
    });

    it('should handle errors when patching AI symbols', () => {
      const aiSymbolsPatch: AISymbolsPatch = {
        symbolsIds: ['1', '2'],
        category: PatternSymbolCategory.FireAlarm,
      };

      aiSymbolService.patchAISymbols(aiSymbolsPatch).subscribe(
        () => fail('Expected an error, but got a success response'),
        (error) => expect(error.status).toBe(500)
      );

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary`);
      expect(req.request.method).toBe('PATCH');
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('loadAISymbolCategories', () => {
    it('should send a GET request to load AI symbol categories', () => {
      const mockResponse: PatternSymbolCategory[] = [
        PatternSymbolCategory.Communications,
        PatternSymbolCategory.FireAlarm,
        PatternSymbolCategory.LightingFixtures,
      ];

      aiSymbolService.loadAISymbolCategories().subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary/categories`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should handle errors when loading AI symbol categories', () => {
      aiSymbolService.loadAISymbolCategories().subscribe(
        () => fail('Expected an error, but got a success response'),
        (error) => expect(error.status).toBe(500)
      );

      const req = httpTestingController.expectOne(`${patternBaseUri}/symbolLibrary/categories`);
      expect(req.request.method).toBe('GET');
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
