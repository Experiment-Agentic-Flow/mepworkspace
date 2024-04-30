import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { MockService } from 'ng-mocks';
import { AssembliesDataAccessStateService } from './assemblies-data-access-state.service';

describe('AssembliesDataAccessStateService', () => {
  let discoverySearchService: DiscoverySearchService;

  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService);

    TestBed.configureTestingModule({
      providers: [
        AssembliesDataAccessStateService,
        {
          provide: DiscoverySearchService,
          useValue: discoverySearchService,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  describe('getItemsDetails', () => {
    it('should call getMultipleItemsDetails from DiscoverySearchService', () => {
      jest.spyOn(discoverySearchService, 'getMultipleItemsDetails');

      const subject = TestBed.inject(AssembliesDataAccessStateService);
      const itemIds = ['1', '2'];
      subject.getTopazItemsDetails(itemIds);
      expect(discoverySearchService.getMultipleItemsDetails).toHaveBeenCalledWith(itemIds);
    });
  });
});
