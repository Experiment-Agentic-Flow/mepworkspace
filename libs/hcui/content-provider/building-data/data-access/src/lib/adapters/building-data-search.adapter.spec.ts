import { TestBed } from '@angular/core/testing';
import { BuildingDataSearchService } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { SearchParams } from '@hcworkspace/shared/content/unified-search/data-access';
import { of } from 'rxjs';
import { BuildingDataSearchAdapter } from './building-data-search.adapter';

describe('BuildingDataSearchAdapter', () => {
  beforeEach(() => {
    const buildingDataSearchServiceStub = {
      search: () => {},
    };
    TestBed.configureTestingModule({
      providers: [
        BuildingDataSearchAdapter,
        { provide: BuildingDataSearchService, useFactory: () => buildingDataSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataSearchAdapter);
    expect(subject).toBeDefined();
  });

  describe('Pagination', () => {
    it('should be configured to support client side paging', () => {
      const subject = TestBed.inject(BuildingDataSearchAdapter);
      expect(subject.paginationMode).toEqual('client');
    });
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(BuildingDataSearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('Keyword Search', () => {
    it('should perform a building data search for the specified keyword', () => {
      const searchService = TestBed.inject(BuildingDataSearchService);
      const searchSpy = spyOn(searchService, 'search').and.returnValue(of());
      const subject = TestBed.inject(BuildingDataSearchAdapter);

      // Act
      const emits = [];
      subject.runSearchQuery(<SearchParams>{ searchTerm: 'search-term' }).subscribe();

      // Assert
      const callArgs = searchSpy.calls.first().args[0];
      expect(callArgs.searchWords).toEqual('search-term');
    });

    it('should perform a building data search for up to 1000 records', () => {
      const searchService = TestBed.inject(BuildingDataSearchService);
      const searchSpy = spyOn(searchService, 'search').and.returnValue(of());

      const subject = TestBed.inject(BuildingDataSearchAdapter);

      // Act
      const emits = [];
      subject.runSearchQuery(<SearchParams>{ searchTerm: 'search-term' }).subscribe();

      // Assert
      const callArgs = searchSpy.calls.first().args[0];
      expect(callArgs.recordCount).toEqual(1000);
    });

    it('should perform a building data search with no record offset', () => {
      const searchService = TestBed.inject(BuildingDataSearchService);
      const searchSpy = spyOn(searchService, 'search').and.returnValue(of());
      const subject = TestBed.inject(BuildingDataSearchAdapter);

      // Act
      const emits = [];
      subject.runSearchQuery(<SearchParams>{ searchTerm: 'search-term' }).subscribe();

      // Assert
      const callArgs = searchSpy.calls.first().args[0];
      expect(callArgs.startRecordIndex).toEqual(0);
    });

    it('should perform a building data search for imperial items only', () => {
      const searchService = TestBed.inject(BuildingDataSearchService);
      const searchSpy = spyOn(searchService, 'search').and.returnValue(of());
      const subject = TestBed.inject(BuildingDataSearchAdapter);

      // Act
      const emits = [];
      subject.runSearchQuery(<SearchParams>{ searchTerm: 'search-term' }).subscribe();

      // Assert
      const callArgs = searchSpy.calls.first().args[0];
      expect(callArgs.unitsOriginID).toEqual(1);
    });

    it('should return the searched building data in the correct format that includes an id property that matches the fitting entry id', () => {
      const searchService = TestBed.inject(BuildingDataSearchService);
      spyOn(searchService, 'search').and.returnValue(
        of(<any>[
          { fittingEntryID: 1, longDescription: 'item-a' },
          { fittingEntryID: 2, longDescription: 'item-b' },
        ])
      );
      const subject = TestBed.inject(BuildingDataSearchAdapter);

      // Act
      const emits = [];
      subject.runSearchQuery(<SearchParams>{ searchTerm: 'search-term' }).subscribe((response) => emits.push(response));

      // Assert
      expect(emits[0]).toEqual({
        data: [
          { id: 1, fittingEntryID: 1, longDescription: 'item-a' },
          { id: 2, fittingEntryID: 2, longDescription: 'item-b' },
        ],
      });
    });
  });
  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(BuildingDataSearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });
});
