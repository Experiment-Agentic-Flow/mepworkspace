import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { AssembliesDataAccessStateService } from './assemblies-data-access-state.service';
import { ContentProvidersStateService } from './content-providers-state.service';

describe('AssembliesDataAccessStateService', () => {
  let discoverySearchService: DiscoverySearchService;

  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService);
    spyOnAllFunctions(discoverySearchService);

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
    it('should call getItemsDetails from DiscoverySearchService and get DiscoveryItems', () => {
      const subject = TestBed.inject(AssembliesDataAccessStateService);
      const itemIds = ['1', '2'];
      subject.getItemsDetails(itemIds);
      expect(discoverySearchService.getMultipleItemsDetails).toHaveBeenCalledWith(itemIds);
    });
  });
});
