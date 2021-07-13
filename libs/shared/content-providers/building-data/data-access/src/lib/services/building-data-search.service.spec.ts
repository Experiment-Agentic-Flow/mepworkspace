import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BuildingDataSearchService } from './building-data-search.service';
import { BuildingDataDataAccessConfig } from '../config/building-data-access.config';
import { SearchResultsViewModel } from '../models/search-results-view.model';

describe('BuildingDataSearchService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BuildingDataSearchService, { provide: BuildingDataDataAccessConfig, useFactory: () => ({}) }],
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
          productDisciplineID: 1,
        })
        .subscribe();

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://buildingdata/consumer',
      });

      expect(mockRequest.request.body).toEqual({
        searchWords: 'search-term',
        startRecordIndex: 0,
        recordCount: 100,
        productDisciplineID: 1,
      });
    });

    it('should return the search results', () => {
      const config = TestBed.inject(BuildingDataDataAccessConfig);
      config.buildingDataURI = 'https://buildingdata/consumer';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(BuildingDataSearchService);

      // Act
      let result;
      subject.search(<any>{ searchWords: 'search-term' }).subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController
        .expectOne({
          method: 'POST',
          url: 'https://buildingdata/consumer',
        })
        .flush([{}]);

      expect(result).toEqual([{}]);
    });
  });

  describe('getItemDetails', () => {
    it('should return the item details', () => {
      const config = TestBed.inject(BuildingDataDataAccessConfig);
      config.buildingDataURI = 'https://buildingdata/consumer';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(BuildingDataSearchService);

      // Act
      let result;
      subject.getItemDetails('item-id', 'labor-unit').subscribe((response) => (result = response));

      // Assert
      httpTestingController
        .expectOne({
          method: 'GET',
          url: `https://buildingdata/consumer/buildingdataitemdetails/${'item-id'}/${'labor-unit'}`,
        })
        .flush({ id: 'item-id' });

      expect(result).toEqual({ id: 'item-id' });
    });
  });

  describe('getFittingItemsLaborByLaborUnits', () => {
    it('should return the fitting items labor based on labor units', () => {
      const config = TestBed.inject(BuildingDataDataAccessConfig);
      config.buildingDataURI = 'https://buildingdata/consumer';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(BuildingDataSearchService);

      // Act
      let result;
      subject
        .getFittingItemsLaborByLaborUnits('MCAA Labor', [{ id: '1', size: 'size-1' }])
        .subscribe((response) => (result = response));

      // Assert
      const request = httpTestingController.expectOne({
        method: 'POST',
        url: `https://buildingdata/consumer/getfittingitemslaborbylaborunits/MCAA Labor`,
      });

      request.flush([{ id: '1', size: 'size-1', laborHours: 10 }]);

      expect(request.request.body).toEqual([{ id: '1', size: 'size-1' }]);
      expect(result).toEqual([{ id: '1', size: 'size-1', laborHours: 10 }]);
    });
  });
});
