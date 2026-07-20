import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ItemLibrarySearchConfigFactory } from '../search-config/item-library-search-config.factory';
import { ItemLibraryApiService } from './item-library-api.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('ItemLibraryApiService   ', () => {
  const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ItemLibraryApiService,
        { provide: ItemLibrarySearchConfigFactory, useValue: itemLibrarySearchConfigFactory },
      ],
    });
  });

  describe('getSearchConfig', () => {
    it('should call getSearchConfig on the ItemLibrarySearchConfigFactory', () => {
      jest.spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(ItemLibraryApiService);

      service.getSearchConfig('UK', LaborUnits.CustomLabor, ['source1', 'source2']);

      expect(itemLibrarySearchConfigFactory.getSearchConfig).toHaveBeenCalledWith('UK', LaborUnits.CustomLabor, [
        'source1',
        'source2',
      ]);
    });

    it(`should call getSearchConfig on the ItemLibrarySearchConfigFactory setting region to empty, 
      laborUnit to TrimbleLabor and sourcefilters to an empty array if not set`, () => {
      jest.spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(ItemLibraryApiService);

      service.getSearchConfig();

      expect(itemLibrarySearchConfigFactory.getSearchConfig).toHaveBeenCalledWith('', LaborUnits.TrimbleLabor, []);
    });
  });
});
