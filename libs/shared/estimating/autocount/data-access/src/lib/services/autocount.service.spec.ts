import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  Count,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  SearchPatchOption,
  SearchResult,
  SearchTemplate,
  SubSearchModel,
} from '@hcworkspace/shared/estimating/autocount/model';
import { cold } from 'jasmine-marbles';
import { AutocountConfig } from '../config/autocount.config';
import { AutocountService } from './autocount.service';

describe('AutocountService', () => {
  let autocountService: AutocountService;
  let autocountConfig: AutocountConfig;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    autocountConfig = {
      autocountURI: 'autocount-uri',
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AutocountService, { provide: AutocountConfig, useValue: autocountConfig }],
    });

    autocountService = TestBed.inject(AutocountService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('createPatternSearch', () => {
    it('should throw if given height is negative', () => {
      const result = autocountService.createPatternSearch({
        height: -1,
      } as SearchTemplate);

      expect(result).toBeObservable(cold('#', null, 'Error invalid template height or width'));
    });

    it('should throw if given width is negative', () => {
      const result = autocountService.createPatternSearch({
        width: -1,
      } as SearchTemplate);

      httpTestingController.expectNone('autocount-uri/pattern');

      expect(result).toBeObservable(cold('#', null, 'Error invalid template height or width'));
    });

    it('should return result of POST with valid template to /pattern', (done) => {
      autocountService
        .createPatternSearch({
          x: 10.2,
          y: 30.45,
          width: 50.243,
          height: 30.23,
          confidence: 0.8,
          rotations: [0],
          url: 'test-url',
          name: 'My Fixture',
          delta: 100,
        })
        .subscribe((result) => {
          expect(result).toEqual({ data: true });
          done();
        });

      const req = httpTestingController.expectOne('autocount-uri/pattern');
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

      const req = httpTestingController.expectOne('autocount-uri/pattern/list');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        url: 'dGVzdC11cmw=',
      });
      req.flush({ data: [testSearch] });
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

      const req = httpTestingController.expectOne('autocount-uri/pattern/' + searchId);

      expect(req.request.method).toBe('DELETE');
      expect(req.request.url).toEqual('autocount-uri/pattern/' + searchId);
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

      const req = httpTestingController.expectOne(`autocount-uri/pattern/${searchId}/sub/${subSearchId}`);

      expect(req.request.method).toBe('DELETE');
      expect(req.request.url).toEqual(`autocount-uri/pattern/${searchId}/sub/${subSearchId}`);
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

      const req = httpTestingController.expectOne('autocount-uri/pattern/matches/' + searchId);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual('autocount-uri/pattern/matches/' + searchId);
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
        expect(result).toEqual({ data: [testSearch] });
        done();
      });

      const req = httpTestingController.expectOne('autocount-uri/count/list');
      expect(req.request.method).toBe('POST');
      req.flush({ data: [testSearch] });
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

      const req = httpTestingController.expectOne(`autocount-uri/pattern/repeat`);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual(`autocount-uri/pattern/repeat`);
      req.flush({ data: true });
    });
  });

  describe('patchSearch()', () => {
    it('should update main search by patching', (done) => {
      const searchId = 'searchId';
      const searchPatchOptions: SearchPatchOption[] = [
        {
          op: 'replace',
          path: '/prop-name',
          value: 'something',
        },
      ];
      autocountService.patchSearch(searchId, searchPatchOptions).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(`${autocountConfig.autocountURI}/pattern/${searchId}`);

      expect(req.request.method).toBe('PATCH');
      expect(req.request.body.searchPatch).toEqual(searchPatchOptions);
      expect(req.request.url).toEqual(`${autocountConfig.autocountURI}/pattern/${searchId}`);
      req.flush({ data: true });
    });
  });

  describe('updateSubSearch()', () => {
    it('should update a sub-search', (done) => {
      const searchId = 'searchId';
      const subSearchId = 'sub-searchId';
      const subSearchModel: SubSearchModel = {
        layerId: 'layerId',
        searchId,
        styleId: 'styleId',
        subSearchId,
      };

      autocountService.updateSubSearch(subSearchModel).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.data).toBe(true);
        done();
      });

      const req = httpTestingController.expectOne(
        `${autocountConfig.autocountURI}/pattern/${searchId}/sub/${subSearchId}`
      );

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        layerId: subSearchModel.layerId,
        styleId: subSearchModel.styleId,
      });
      expect(req.request.url).toEqual(
        `${autocountConfig.autocountURI}/pattern/${searchId}/sub/${subSearchId}`
      );
      req.flush({ data: true });
    });
  });
});
