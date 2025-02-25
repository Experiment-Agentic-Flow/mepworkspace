import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { FavoriteListsApiService } from './favorite-lists-api.service';
import { FavoriteListsSearchConfigFactory } from '../search-config/favorite-lists-search-config.factory';

describe('FavoriteListsApiService  ', () => {
  const  favoriteListsSearchConfigFactory = MockService(FavoriteListsSearchConfigFactory);

  beforeEach(() => {
  
    TestBed.configureTestingModule({
      providers: [
        FavoriteListsApiService, 
        { provide: FavoriteListsSearchConfigFactory, useValue: favoriteListsSearchConfigFactory }
      ],
    });
  });

  describe('getSearchConfig', () => {
    it('should call getSearchConfig on the FavoriteListsSearchConfigFactory', () => {
        jest.spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(FavoriteListsApiService );

      service.getSearchConfig('UK', ['source1', 'source2']);

      
      expect(favoriteListsSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith('UK', ['source1', 'source2']);
    });
    
    it('should call getSearchConfig on the FavoriteListsSearchConfigFactory setting sourcefilters to an empty array if not set', () => {
        jest.spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(FavoriteListsApiService );

      service.getSearchConfig('UK');

      
      expect(favoriteListsSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith('UK', []);
    });
  });
});