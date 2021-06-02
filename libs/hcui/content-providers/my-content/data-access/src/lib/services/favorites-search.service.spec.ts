import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { of, BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FavoritesSearchService } from './favorites-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';

const config: MyContentDataAccessConfig = <any>{};

describe('FavoritesSearchService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        FavoritesSearchService,
        { provide: MyContentDataAccessConfig, useFactory: () => config },
      ]
    })
  });

  it('should be created', () => {
    const subject = TestBed.inject(FavoritesSearchService);
    expect(subject).toBeTruthy();
  });

  describe('loadFavoriteLists()', () => {
    it('should return an array of favorite lists from the inventory service', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(FavoritesSearchService);
      const expectedURI = 'https://dev-inventoryServiceTest/inventories/favorite';

      config.favoriteURI = expectedURI;

      let response;
      subject.loadFavoriteLists().subscribe(result => (response = result));
      const mockFavorite = <any>{ id: 'abc123', name: 'favetyfave', industry: 'Electrical' };
      const mockFavorite2 = <any>{ id: 'def456', name: 'flavetyflave', industry: 'Mechanical' };
      const mockFavoriteList = [mockFavorite, mockFavorite2];

      const testRequest = httpTestingController.expectOne(expectedURI);
      testRequest.flush(mockFavoriteList);

      expect(response).toEqual(mockFavoriteList);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedURI);
    });
  });

});

