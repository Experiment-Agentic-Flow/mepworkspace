import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { MockService } from 'ng-mocks';
import { CustomAssembliesApiService } from './custom-assemblies-api.service';
import { ContentListManagerService } from '../services/content-list-manager.service';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: (options) => {
      return options;
    },
  };
});


describe('CustomAssembliesApiService', () => {
  let discoverySearchService: DiscoverySearchService;
  let contentListManagerService: ContentListManagerService;
  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService);
    contentListManagerService = MockService(ContentListManagerService);
    TestBed.configureTestingModule({
      providers: [
        CustomAssembliesApiService,
        {
          provide: DiscoverySearchService,
          useValue: discoverySearchService,
        },
        {
          provide: ContentListManagerService,
          useValue: contentListManagerService,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    expect(subject).toBeTruthy();
  });

  describe('getTopazItemsDetails', () => {
    it('should call getMultipleItemsDetails from DiscoverySearchService', () => {
      jest.spyOn(discoverySearchService, 'getMultipleItemsDetails');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1', '2'];
      subject.getTopazItemsDetails(itemIds);
      expect(discoverySearchService.getMultipleItemsDetails).toHaveBeenCalledWith(itemIds);
    });
  });
  describe('getContentListItemsDetails', () => {
    it('should call getItem from ContentListManagerService', () => {
      jest.spyOn(contentListManagerService, 'getItemsByIds');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1'];
      subject.getContentListItemsDetails(itemIds);
      expect(contentListManagerService.getItemsByIds).toHaveBeenCalledWith(itemIds);
    });

    it('shouldnot  call getItem from ContentListManagerService', () => {
      jest.spyOn(contentListManagerService, 'getItemsByIds');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = null
      subject.getContentListItemsDetails(itemIds);
      expect(contentListManagerService.getItemsByIds).not.toHaveBeenCalled();
    });
  });
});
