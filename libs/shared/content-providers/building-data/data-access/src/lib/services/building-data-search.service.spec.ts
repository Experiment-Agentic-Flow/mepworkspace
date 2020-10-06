import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BuildingDataSearchService } from './building-data-search.service';
import { BuildingDataDataAccessConfig } from '../config/building-data-access.config';
import { SearchResultsViewModel } from '../models/search-results-view.model';

describe('BuildingDataSearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BuildingDataSearchService, { provide: BuildingDataDataAccessConfig, useFactory: () => ({}) }]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataSearchService);
    expect(subject).toBeDefined();
  });

  describe('search', () => {
    it('should make a request to the Building Data API for items based on the provided search filter', () => {
      const config = TestBed.inject(BuildingDataDataAccessConfig);
      config.buildingDataURI = 'https://buildingdata/consumer';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(BuildingDataSearchService);

      // Act
      subject
        .search(<any>{
          searchWords: 'search-term',
          startRecordIndex: 0,
          recordCount: 100,
          productDisciplineID: 1
        })
        .subscribe();

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://buildingdata/consumer'
      });

      expect(mockRequest.request.body).toEqual({
        searchWords: 'search-term',
        startRecordIndex: 0,
        recordCount: 100,
        productDisciplineID: 1
      });
    });

    it('should return the search results', () => {
      const config = TestBed.inject(BuildingDataDataAccessConfig);
      config.buildingDataURI = 'https://buildingdata/consumer';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(BuildingDataSearchService);

      // Act
      let result;
      subject.search(<any>{ searchWords: 'search-term' }).subscribe(response => (result = response));

      // Assert
      const mockRequest = httpTestingController
        .expectOne({
          method: 'POST',
          url: 'https://buildingdata/consumer'
        })
        .flush([{}]);

      expect(result).toEqual([{}]);
    });
  });
});
