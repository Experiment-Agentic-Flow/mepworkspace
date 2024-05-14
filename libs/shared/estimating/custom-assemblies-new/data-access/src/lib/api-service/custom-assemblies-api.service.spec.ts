import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { MockService } from 'ng-mocks';
import { CustomAssembliesApiService } from './custom-assemblies-api.service';
import { ContentListManagerService } from '../services/content-list-manager.service';
import { ContentProviderFactory } from './content-provider-factory/content-provider.factory';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { of } from 'rxjs';

describe('CustomAssembliesApiService', () => {
  let discoverySearchService: DiscoverySearchService;
  let contentListManagerService: ContentListManagerService;
  let customerFacade: CustomerFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    discoverySearchService = MockService(DiscoverySearchService);
    contentListManagerService = MockService(ContentListManagerService);
    contentProviderFactory = MockService(ContentProviderFactory);
    customerFacade = MockService(CustomerFacade);
    applicationSettingsFacade = MockService(ApplicationSettingsFacade);
    licenseFacade = MockService(LicenseFacade);

    const licenseFacadeStub = {
      get featureFlagData$() {
        return of({ CT_AssemblyItemsEnhancements: true });
      }
    } as LicenseFacade;

    const customerFacadeStub = {
      get selectedCustomerId$() {
        return of('accountId');
      },
    } as CustomerFacade;

    const applicationSettingsFacadeStub = {
      get applicationSettings$() {
        return of({region: 'NA'});
      },
    } as ApplicationSettingsFacade;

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
        {
          provide: ContentProviderFactory,
          useValue: {},
        },
        {
          provide: CustomerFacade,
          useValue: customerFacadeStub,
        },
        {
          provide: ApplicationSettingsFacade,
          useValue: applicationSettingsFacadeStub,
        },
        {
          provide: LicenseFacade,
          useValue: licenseFacadeStub,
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
      jest.spyOn(contentListManagerService, 'getItem');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = ['1'];
      subject.getContentListItemsDetails(itemIds);
      expect(contentListManagerService.getItem).toHaveBeenCalledWith(itemIds[0]);
    });

    it('should not call getItem from ContentListManagerService', () => {
      jest.spyOn(contentListManagerService, 'getItem');

      const subject = TestBed.inject(CustomAssembliesApiService);
      const itemIds = null
      subject.getContentListItemsDetails(itemIds);
      expect(contentListManagerService.getItem).not.toHaveBeenCalled();
    });
  });

  it('should initialize assemblyItemsEnhancements$', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    subject.assemblyItemsEnhancements$.subscribe((value) => {
      expect(value).toBe(true);
    });
  });

  it('should initialize selectedCustomerId$', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    subject.selectedCustomerId$.subscribe((value) => {
      expect(value).toBe('accountId');
    });
  });

  it('should initialize applicationSettings$', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    subject.applicationSettings$.subscribe((value) => {
      expect(value).toBe({region: 'NA'});
    });
  });

  it('should initialize accessCraftTableEnabled$', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    subject.accessCraftTableEnabled$.subscribe((value) => {
      expect(value).toBe(true);
    });
  });

  it('should initialize isAssembliesTakeoffEnabled$', () => {
    const subject = TestBed.inject(CustomAssembliesApiService);
    subject.isAssembliesTakeoffEnabled$.subscribe((value) => {
      expect(value).toBe(false);
    });
  });
});
