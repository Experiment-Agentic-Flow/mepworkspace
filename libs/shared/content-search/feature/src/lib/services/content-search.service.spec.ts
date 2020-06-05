import { TestBed } from '@angular/core/testing';
import { ContentSearchService } from './content-search.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentSearchProvider, SearchParams, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { Observable, of } from 'rxjs';
import { ComponentRegistrationService } from './component-registration.service';
import { EventEmitter } from '@angular/core';
import { SearchBarComponent } from '@hcworkspace/shared/content-search/ui';
import { ISearchPanelComponent } from 'libs/shared/content-search/ui/src/lib/interfaces/search-panel-component';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { MockProviderConfig } from '@hcworkspace/shared/content-providers';
import { MockProviderAdapter } from 'libs/shared/content-providers/src/lib/mock-provider/adapters/mock-provider.adapter';
import { MockProviderService } from 'libs/shared/content-providers/src/lib/mock-provider/services/mock-provider.service';

class MockContentSearchProvider implements ContentSearchProvider {
  runSearchQuery(searchparams: SearchParams) {
    return new Observable<any[]>();
  }
};

class MockSearchBarComponent implements ISearchPanelComponent {
  searchTermChange = new EventEmitter();
}

describe('ContentSearchService', () => {
  beforeEach(() => {
    const contentProviderFacadeStub: ContentProviderFacade = <any>{
      contentProviders$: of(),
      selectedContentProvider$: of(),
      addContentProvider() { },
      selectContentProvider() { }
    };

    const componentRegistrationServiceStub: ComponentRegistrationService = <any>{
      registerComponent() {
      }
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        ContentSearchService,
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacadeStub },
        { provide: ComponentRegistrationService, useFactory: () => componentRegistrationServiceStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentSearchService);
    expect(subject).toBeTruthy();
  });

  describe('Provider Configuration', () => {
    it('should error when no provider configuration has been specified', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      expect(() => subject.addContentProvider(undefined)).toThrow();
    });

    it('should error when provider configuration does not specify a search provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const providerService = new MockProviderService();
      const providerAdapter = new MockProviderAdapter(providerService);
      const providerConfig = new MockProviderConfig(providerAdapter);
      delete providerConfig.searchProvider;
      expect(() => subject.addContentProvider(providerConfig)).toThrow();
    });
  });

  describe('AddContentProvider', () => {
    it('should register a newly added provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;

      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.addContentProvider = jasmine.createSpy('addContentProvider');
      const providerService = new MockProviderService();
      const providerAdapter = new MockProviderAdapter(providerService);
      const providerConfig = new MockProviderConfig(providerAdapter);
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.addContentProvider).toHaveBeenCalledWith('mock-provider', mockContentSearchProvider);
    });

    it('should set the first provider that is registered as being selected by default', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;

      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentProvider');

      const providerService = new MockProviderService();
      const providerAdapter = new MockProviderAdapter(providerService);
      const providerConfig = new MockProviderConfig(providerAdapter);
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalled();
    });

    it('should register the provided search bar component when an override is specified', () => {
      const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      providerfacadeStub.addContentProvider = () => 'provider-id';
      const componentRegistrationServiceStub = TestBed.get(ComponentRegistrationService) as ComponentRegistrationService;
      componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

      const providerService = new MockProviderService();
      const providerAdapter = new MockProviderAdapter(providerService);
      const providerConfig = new MockProviderConfig(providerAdapter);
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;
      providerConfig.components.searchComponent.componentOverride = MockSearchBarComponent;

      subject.addContentProvider(providerConfig);

      expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(jasmine.any(String), ContentPanelComponentKey.searchBar,
        MockSearchBarComponent, undefined);
    })

    it('should register the default search bar component when no override has been specified', () => {
      const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      providerfacadeStub.addContentProvider = () => 'provider-id';
      const componentRegistrationServiceStub = TestBed.get(ComponentRegistrationService) as ComponentRegistrationService;
      componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

      const providerService = new MockProviderService();
      const providerAdapter = new MockProviderAdapter(providerService);
      const providerConfig = new MockProviderConfig(providerAdapter);
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(jasmine.any(String), ContentPanelComponentKey.searchBar,
        SearchBarComponent, undefined);
    })

    it('should NOT set subsequent registered providers as being selected by default', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;

      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentCatalog');

      const providerService = new MockProviderService();
      const providerAdapter = new MockProviderAdapter(providerService);
      const providerConfig = new MockProviderConfig(providerAdapter);
      providerConfig.providerName = 'first-mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);
      providerConfig.providerName = 'second-mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalledTimes(1);
    });

    //!!!TODO: Write new results override tests
  });
});
