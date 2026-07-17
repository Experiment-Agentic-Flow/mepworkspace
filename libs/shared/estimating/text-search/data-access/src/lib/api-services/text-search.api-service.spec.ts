import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FileCountResult,
  FileSearchMatch,
  TextSearchHighlight,
} from '@hcworkspace/shared/estimating/text-search/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TextSearchFacade } from '../+state/text-search.facade';
import { TextSearchApiService } from './text-search.api-service';

describe('TextSearchApiService', () => {
  let textSearchFacade: TextSearchFacade;

  beforeEach(() => {
    jest.resetAllMocks();

    textSearchFacade = MockService(TextSearchFacade, {
      isTextSearchEnabled: signal(false),
      isSearchTextVisible: signal(false),
      textSearchHighlights: signal([] as TextSearchHighlight[]),
      activeTextHighlightIndex: signal(-1),
      searchDrawing: jest.fn().mockReturnValue(of([] as FileSearchMatch[])),
      clearTextSearch: jest.fn(),
      countAllDrawings: jest.fn().mockReturnValue(of([] as FileCountResult[])),
      clearAllDrawingsTextSearch: jest.fn(),
      toggleSearchText: jest.fn(),
      closeSearchText: jest.fn(),
      highlightTextSearchResults: jest.fn(),
      clearTextSearchHighlights: jest.fn(),
    });
    spyOnAllFunctions(textSearchFacade);

    TestBed.configureTestingModule({
      providers: [{ provide: TextSearchFacade, useValue: textSearchFacade }],
    });
  });

  it('should expose isTextSearchEnabled from facade', () => {
    const service = TestBed.inject(TextSearchApiService);

    expect(service.isTextSearchEnabled).toBe(textSearchFacade.isTextSearchEnabled);
  });

  it('should expose isSearchTextVisible from facade', () => {
    const service = TestBed.inject(TextSearchApiService);

    expect(service.isSearchTextVisible).toBe(textSearchFacade.isSearchTextVisible);
  });

  it('should expose textSearchHighlights from facade', () => {
    const service = TestBed.inject(TextSearchApiService);

    expect(service.textSearchHighlights).toBe(textSearchFacade.textSearchHighlights);
  });

  it('should expose activeTextHighlightIndex from facade', () => {
    const service = TestBed.inject(TextSearchApiService);

    expect(service.activeTextHighlightIndex).toBe(textSearchFacade.activeTextHighlightIndex);
  });

  it('should delegate searchDrawing when called', () => {
    const service = TestBed.inject(TextSearchApiService);
    const expectedResult: FileSearchMatch[] = [
      {
        drawingId: 'drawing-1',
        fileKey: 'file-key-1',
        boundingBox: [0, 0, 1, 0, 1, 1, 0, 1],
      },
    ];
    (textSearchFacade.searchDrawing as jest.Mock).mockReturnValue(of(expectedResult));

    service.searchDrawing('drawing-1', 'file-key-1', 'query').subscribe((result) => {
      expect(result).toEqual(expectedResult);
    });

    expect(textSearchFacade.searchDrawing).toHaveBeenCalledWith('drawing-1', 'file-key-1', 'query');
  });

  it('should delegate clearTextSearch when called', () => {
    const service = TestBed.inject(TextSearchApiService);

    service.clearTextSearch();

    expect(textSearchFacade.clearTextSearch).toHaveBeenCalled();
  });

  it('should delegate countAllDrawings when called', () => {
    const service = TestBed.inject(TextSearchApiService);
    const expectedResult: FileCountResult[] = [{ fileKey: 'file-key-1', count: 3 }];
    (textSearchFacade.countAllDrawings as jest.Mock).mockReturnValue(of(expectedResult));

    service.countAllDrawings('query').subscribe((result) => {
      expect(result).toEqual(expectedResult);
    });

    expect(textSearchFacade.countAllDrawings).toHaveBeenCalledWith('query');
  });

  it('should delegate clearAllDrawingsTextSearch when called', () => {
    const service = TestBed.inject(TextSearchApiService);

    service.clearAllDrawingsTextSearch();

    expect(textSearchFacade.clearAllDrawingsTextSearch).toHaveBeenCalled();
  });

  it('should delegate toggleSearchText when called', () => {
    const service = TestBed.inject(TextSearchApiService);

    service.toggleSearchText();

    expect(textSearchFacade.toggleSearchText).toHaveBeenCalled();
  });

  it('should delegate closeSearchText when called', () => {
    const service = TestBed.inject(TextSearchApiService);

    service.closeSearchText();

    expect(textSearchFacade.closeSearchText).toHaveBeenCalled();
  });

  it('should delegate highlightTextSearchResults when called', () => {
    const service = TestBed.inject(TextSearchApiService);
    const highlights: TextSearchHighlight[] = [
      {
        drawingId: 'drawing-1',
        fileKey: 'file-key-1',
        boundingBox: [0, 0, 1, 0, 1, 1, 0, 1],
      },
    ];

    service.highlightTextSearchResults(highlights, 0);

    expect(textSearchFacade.highlightTextSearchResults).toHaveBeenCalledWith(highlights, 0);
  });

  it('should delegate clearTextSearchHighlights when called', () => {
    const service = TestBed.inject(TextSearchApiService);

    service.clearTextSearchHighlights();

    expect(textSearchFacade.clearTextSearchHighlights).toHaveBeenCalled();
  });
});
