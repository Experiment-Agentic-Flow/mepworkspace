import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TrimbleLibrarySearchConfigFactory } from '../search-config/trimble-library-search-config.factory';
import { TrimbleLibraryApiService } from './trimble-library-api.service';
import { FavoriteListsApiService } from './favorite-lists-api.service';

describe('FavoriteListsApiService  ', () => {
  let trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory;

  beforeEach(() => {
    trimbleLibrarySearchConfigFactory = MockService(TrimbleLibrarySearchConfigFactory);
    
    TestBed.configureTestingModule({
      providers: [
        FavoriteListsApiService , 
        { provide: TrimbleLibrarySearchConfigFactory, useValue: trimbleLibrarySearchConfigFactory }
      ],
    });
  });

  describe('getSearchConfig', () => {
    it('should call getSearchConfig on the TrimbleLibrarySearchConfigFactory', () => {
        jest.spyOn(trimbleLibrarySearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(TrimbleLibraryApiService );

      service.getSearchConfig(<any>{id: "1234"}, <any>{id: "456"}, 'region');

      
      expect(trimbleLibrarySearchConfigFactory.getSearchConfig).toHaveBeenCalledWith({id: "1234"}, {id: "456"}, 'region');
    });
    
    it('should call getSearchConfig on the TrimbleLibrarySearchConfigFactory setting region to empty string if not set', () => {
        jest.spyOn(trimbleLibrarySearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(TrimbleLibraryApiService );

      service.getSearchConfig(<any>{id: "1234"}, <any>{id: "456"});

      
      expect(trimbleLibrarySearchConfigFactory.getSearchConfig).toHaveBeenCalledWith({id: "1234"}, {id: "456"}, '');
    });
  });
});