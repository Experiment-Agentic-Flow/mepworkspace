import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AIDetectionStatus,
  Count,
  Match,
  PatternSymbolCategory,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchResult,
  SearchTemplate,
  SubSearchPatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { cold } from 'jest-marbles';
import { AddMatchesRequest, AutocountService, RunAiForDrawingsRequest } from './autocount.service';

describe('AutocountService', () => {
  let autocountService: AutocountService;
  let httpTestingController: HttpTestingController;

  const patternBaseUri = 'http://pattern.service/patternservice';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AutocountService, { provide: PATTERN_BASE_URI, useValue: patternBaseUri }],
    });

    autocountService = TestBed.inject(AutocountService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('createPatternSearch', () => {
    it('should throw if given height is negative', () => {
      const result = autocountService.createPatternSearch(
        {
          height: -1,
        } as SearchTemplate,
        false
      );

      expect(result).toBeObservable(cold('#', null, 'Error invalid template height or width'));
    });

    it('should throw if given width is negative', () => {
      const result = autocountService.createPatternSearch(
        {
          width: -1,
        } as SearchTemplate,
        false
      );

      httpTestingController.expectNone(`${patternBaseUri}/pattern`);
      httpTestingController.expectNone(`${patternBaseUri}/v2/pattern`);

      expect(result).toBeObservable(cold('#', null, 'Error invalid template height or width'));
    });

    it('should return result of POST with valid template to /pattern', (done) => {
      autocountService
        .createPatternSearch(
          {
            x: 10.2,
            y: 30.45,
            width: 50.243,
            height: 30.23,
            confidence: 0.8,
            rotations: [0],
            url: 'test-url',
            name: 'My Fixture',
            delta: 100,
          },
          false
        )
        .subscribe((result) => {
          expect(result).toEqual({ data: true });
          done();
        });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        searchId: undefined,
        centerx: 10.2,
        centery: 30.45,
        width: 50,
        height: 30,
        confidence: 0.8,
        rotations: [0],
        imageurl: 'test-url',
        name: 'My Fixture',
        delta: 100,
        points: undefined,
        styleId: undefined,
      });
      req.flush({ data: true });
    });

    it('should return result of POST with valid template to /v2/pattern when isV2 is true', (done) => {
      autocountService
        .createPatternSearch(
          {
            x: 10.2,
            y: 30.45,
            width: 50.243,
            height: 30.23,
            confidence: 0.8,
            rotations: [0],
            url: 'test-url',
            name: 'My Fixture',
            delta: 100,
          },
          true
        )
        .subscribe((result) => {
          expect(result).toEqual({ data: true });
          done();
        });

      const req = httpTestingController.expectOne(`${patternBaseUri}/v2/pattern`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        searchId: undefined,
        centerx: 10.2,
        centery: 30.45,
        width: 50,
        height: 30,
        confidence: 0.8,
        rotations: [0],
        imageurl: 'test-url',
        name: 'My Fixture',
        delta: 100,
        points: undefined,
        styleId: undefined,
      });
      req.flush({ data: true });
    });
  });

  describe('getPatternResults', () => {
    it('should return result of POST with encoded url to /pattern/list', (done) => {
      const testSearch = { name: 'test' } as SearchResult;
      autocountService.getPatternResults('test-url').subscribe((result) => {
        expect(result).toEqual({ data: [testSearch] });
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/list`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        url: 'dGVzdC11cmw=',
      });
      req.flush({ data: [testSearch] });
    });

    it('should return empty array without making a request if the url is null', (done) => {
      autocountService.getPatternResults(null).subscribe((result) => {
        expect(result).toEqual({ data: [] });
        done();
      });

      httpTestingController.expectNone(`${patternBaseUri}/pattern/list`);
    });
  });

  describe('deletePatternSearchResult', () => {
    it('should delete the search on the server side', (done) => {
      const searchId = 'search-Id';

      autocountService.deletePatternSearchResult(searchId).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/${searchId}`);

      expect(req.request.method).toBe('DELETE');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/${searchId}`);
      req.flush({ data: true });
    });
  });

  describe('deletePatternSubSearchResult', () => {
    it('should delete the subSearch on the server side', (done) => {
      const searchId = 'search-Id';
      const subSearchId = 'sub-search-Id';

      autocountService.deletePatternSubSearchResult(searchId, subSearchId).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/${searchId}/sub/${subSearchId}`);

      expect(req.request.method).toBe('DELETE');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/${searchId}/sub/${subSearchId}`);
      req.flush({ data: true });
    });
  });

  describe('deletePatternSearchResultMatches', () => {
    it('should delete the pattern match on the server side', (done) => {
      const searchId = 'search-Id';
      const matches = ['match23'];

      autocountService.deletePatternMatchResult(searchId, matches).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/matches/${searchId}`);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/matches/${searchId}`);
      expect(req.request.body).toEqual(matches);
      req.flush({ data: true });
    });
  });

  describe('getUpdatedCounts', () => {
    it('should return result of POST with encoded url to /count/list', (done) => {
      const testSearch = { name: 'test' } as SearchResult;
      const counts: Count[] = [
        {
          centerX: 100,
          centerY: 100,
          width: 100,
          height: 100,
        },
      ];
      autocountService.getUpdatedCounts('test-url', counts).subscribe((result) => {
        expect(result).toEqual({ data: [testSearch], status: 'success', message: undefined });
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/count/list`);
      expect(req.request.method).toBe('POST');
      req.flush({ data: [testSearch], status: 'success', message: undefined });
    });
  });

  describe('repeatSearches', () => {
    it('should repeat searches on the server side', (done) => {
      const repeatSearchSources = [{ searchId: 'searchId1', name: '_rename_' }, 'searchId2'] as RepeatSearchSource[];
      const targets = [
        {
          fileUrl: 'fileUrl1',
          workspaceLabel: 'label1',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
        {
          fileUrl: 'fileUrl2',
          workspaceLabel: 'label2',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
      ] as RepeatSearchTarget[];
      const options: RepeatSearchOptions = {
        rotations: [0, 90],
        minimumConfidence: 20,
        useExistingSubRegion: true,
      };

      autocountService.repeatSearches(repeatSearchSources, targets, options).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/repeat`);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/repeat`);
      req.flush({ data: true });
    });
  });

  describe('patchSearch()', () => {
    it('should patch primary search', (done) => {
      const searchId = 'searchId';
      const patch: SubSearchPatch = {
        layerId: 'layerId',
        styleId: 'styleId',
      };

      const updatedSubSearch = { searchId } as SearchResult;

      autocountService.patchSearch(searchId, patch).subscribe((result: any) => {
        expect(result).toBe(updatedSubSearch);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/${searchId}`);

      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(patch);
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/${searchId}`);
      req.flush(updatedSubSearch);
    });
  });

  describe('updateSubSearch()', () => {
    it('should patch secondary search', (done) => {
      const searchId = 'searchId';
      const subSearchId = 'sub-searchId';
      const patch: SubSearchPatch = {
        layerId: 'layerId',
        styleId: 'styleId',
      };

      const updatedSubSearch = { searchId: subSearchId } as SearchResult;

      autocountService.patchSubSearch(searchId, subSearchId, patch).subscribe((result: any) => {
        expect(result).toBe(updatedSubSearch);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/${searchId}/sub/${subSearchId}`);

      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(patch);
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/${searchId}/sub/${subSearchId}`);
      req.flush(updatedSubSearch);
    });
  });

  describe('runAIForSelectedDrawingV2s', () => {
    it('should run AI for selected drawings including schedule items', (done) => {
      const request: RunAiForDrawingsRequest = {
        estimateId: 'estimateId',
        drawings: [{ drawingUrl: 'drawingUrl1', pdfDrawingUrl: 'pdfDrawingUrl1' }],
        categories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
        scheduleItems: [{ key: 'schedule1', category: PatternSymbolCategory.Communications }],
      };

      autocountService.runAIForSelectedDrawingsV2(request).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/ai/start`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush({ data: true });
    });
  });

  describe('loadDoneAIDetectionsForEstimate', () => {
    it('should load done AI detections for an estimate', (done) => {
      const estimateId = 'estimateId';
      const doneAIDetections: AIDetectionStatus[] = [
        {
          drawingUrl: 'drawingUrl1',
          symbolCategories: [PatternSymbolCategory.Communications, PatternSymbolCategory.FireAlarm],
          otherCategories: [],
        },
      ];

      autocountService.loadDoneAIDetectionsForEstimate(estimateId).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toEqual(doneAIDetections);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/ai/status/${estimateId}`);

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/ai/status/${estimateId}`);
      req.flush({ data: doneAIDetections });
    });
  });

  describe('addMatchesToSearch', () => {
    it('should add matches to primary search', (done) => {
      const searchId = 'searchId';
      const addMatchesRequest = {
        matchesToAdd: [
          { confidence: 0.99, counted: true },
          { confidence: 0.98, counted: true },
        ] as Match[],
      } as AddMatchesRequest;

      autocountService.addMatchesToSearch(searchId, addMatchesRequest).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/${searchId}/matches`);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/${searchId}/matches`);
      expect(req.request.body).toEqual(addMatchesRequest);
      req.flush({ data: true });
    });

    it('should add matches to sub-search', (done) => {
      const searchId = 'searchId';
      const subSearchId = 'subSearchId';
      const addMatchesRequest = {
        matchesToAdd: [
          { confidence: 0.99, counted: true },
          { confidence: 0.98, counted: true },
        ] as Match[],
      } as AddMatchesRequest;

      autocountService.addMatchesToSearch(searchId, addMatchesRequest, subSearchId).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${patternBaseUri}/pattern/${searchId}/sub/${subSearchId}/matches`);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual(`${patternBaseUri}/pattern/${searchId}/sub/${subSearchId}/matches`);
      expect(req.request.body).toEqual(addMatchesRequest);
      req.flush({ data: true });
    });
  });
});
