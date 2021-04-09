import { TestBed } from '@angular/core/testing';
import { ContentSearchService } from './content-search.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  ContentSearchAdapter,
  SearchProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { of } from 'rxjs';
import { ComponentRegistrationService } from './component-registration.service';
import { EventEmitter } from '@angular/core';
import {
  SearchBarComponent,
  ResultsComponentConfig,
  ISearchPanelComponent,
  ISearchResultsPanelComponent,
  ResultsGridComponent,
  PageChangeParams,
} from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentSearchProviderConfig } from '../models/content-search-provider-config';
import { EventPublisherService } from './event-publisher.service';
import { ContentSearchOptions } from '../models/content-search-options';
import { ContentSearchEventKeys } from '../models/content-search-event-keys';
import { ContentSearchConfigurationService } from './content-search-configuration.service';

class MockContentSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  pageSize = 7;
  filterCategoriesSupported = true;
}

class MockSearchBarComponent implements ISearchPanelComponent {
  searchTermChange = new EventEmitter<string>();
  clearSearch = new EventEmitter<void>();
  searchText = '';
  contentSourceChanged: EventEmitter<string> = new EventEmitter();
  searchProviders = null;
  selectedSearchProviderId = '';
}

class MockSearchResultsComponent implements ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged: EventEmitter<PageChangeParams>;
  pageSize: number;
  selectedItems: string[];
  selectedItemsChanged: EventEmitter<string[]>;
  selectionChanged: EventEmitter<string[]>;
  pageNumber: number;
  paginationMode: 'client' | 'server';
  totalCount: number;
  setSearchResults: (results: any[]) => void;
  setPagedSearchResults: (results: any[], pageNumber: number, totalCount: number) => void;
  componentBusy: EventEmitter<boolean>;
  enableColumnFilter: true;
}

class MockProviderConfig implements ContentSearchProviderConfig {
  providerKey = '';
  providerName = '';
  searchAdapter = undefined;
  components = {
    searchComponent: {
      componentOverride: undefined
    },
    resultsComponent: {
      componentConfig: undefined
    }
  }
}

describe('ContentSearchService', () => {
  beforeEach(() => {
    const searchProviderFacadeStub: SearchProviderFacade = <any>{
      searchProviders$: of([]),
      selectedSearchProviderId$: of(''),
      selectedSearchProvider$: of(),
      addSearchProvider() { },
      selectSearchProvider() { },
      removeSearchProviders() { },
    };

    const componentRegistrationServiceStub: ComponentRegistrationService = <any>{
      registerComponent() { }
    };

    const eventPublisherServiceStub = {}

    const configurationServiceStub = {
      get options() { return new ContentSearchOptions(); },
      validateProviderConfig() { }
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentSearchService,
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ComponentRegistrationService, useFactory: () => componentRegistrationServiceStub },
        { provide: EventPublisherService, useFactory: () => eventPublisherServiceStub },
        { provide: ContentSearchConfigurationService, useFactory: () => configurationServiceStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentSearchService);
    expect(subject).toBeTruthy();
  });


  describe('AddSearchProviders', () => {
    it('should call addSearchProvider for every provider in the list', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.addSearchProvider = jasmine.createSpy('addSearchProvider');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'mock-provider-key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      const providerConfigs = [providerConfig];

      subject.addSearchProviders(providerConfigs);

      expect(searchProviderStub.addSearchProvider).toHaveBeenCalledWith('mock-provider', 'mock-provider-key', mockContentSearchAdapter);
    });

    it('should check that the specified provider configuration is valid', () => {
      const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      configService.validateProviderConfig = jasmine.createSpy('validateProviderConfig');
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';

      subject.addSearchProviders([providerConfig]);

      expect(configService.validateProviderConfig).toHaveBeenCalledWith(providerConfig);
    });

    it('should register a newly added provider', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.addSearchProvider = jasmine.createSpy('addSearchProvider');
      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'mock-provider-key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addSearchProviders([providerConfig]);

      expect(searchProviderStub.addSearchProvider).toHaveBeenCalledWith('mock-provider', 'mock-provider-key', mockContentSearchAdapter);
    });

    it('should select a provider that has already been added if there is no provider selected', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderStub.addSearchProvider = () => 'provider-id';
      searchProviderStub.searchProviders$ = of(<any>[{ id: 'provider-id', name: 'mock-provider' }]);
      searchProviderStub.selectedSearchProviderId$ = of('');
      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.selectSearchProvider = jasmine.createSpy('selectSearchProvider');
      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addSearchProviders([providerConfig]);

      expect(searchProviderStub.selectSearchProvider).toHaveBeenCalledWith('provider-id');
    });

    it('should set the first provider that is registered as being selected by default', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderStub.searchProviders$ = of(<any>[{ id: '1', key: 'key', name: 'mock-provider' }, { id: '2', key: 'key2', name: 'mock-provider-2' }]);
      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.selectSearchProvider = jasmine.createSpy('selectSearchProvider');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      const providerConfig2 = new MockProviderConfig();
      providerConfig2.providerName = 'mock-provider-2';
      providerConfig2.providerKey = 'key2';
      providerConfig2.searchAdapter = mockContentSearchAdapter;

      subject.addSearchProviders([providerConfig, providerConfig2]);

      expect(searchProviderStub.selectSearchProvider).toHaveBeenCalledWith('1');
    });

    it('should select the provider that is set in the contentSearchOptions as being selected by default', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderStub.addSearchProvider = () => '2';

      const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      spyOnProperty(configService, 'options', 'get').and.returnValue(<any>{
        selectedProviderKey: 'key2'
      });

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.selectSearchProvider = jasmine.createSpy('selectSearchProvider');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      const providerConfig2 = new MockProviderConfig();
      providerConfig2.providerName = 'mock-provider-2';
      providerConfig2.providerKey = 'key2';
      providerConfig2.searchAdapter = mockContentSearchAdapter;

      subject.addSearchProviders([providerConfig, providerConfig2]);

      expect(configService.options.selectedProviderKey).toEqual(providerConfig2.providerKey);
      expect(searchProviderStub.selectSearchProvider).toHaveBeenCalledWith('2');
    });

    describe('Component Registration', () => {
      it('should register the custom search bar component when specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.searchProviders$ = of(<any>[{ id: 'provider-id', name: 'mock-provider' }]);
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

        const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchAdapter = mockContentSearchAdapter;
        providerConfig.components.searchComponent.componentOverride = MockSearchBarComponent;

        subject.addSearchProviders([providerConfig]);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          jasmine.any(String),
          ContentPanelComponentKey.searchBar,
          MockSearchBarComponent
        );
      });

      it('should register the default search bar component when no custom search bar has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

        const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchAdapter = mockContentSearchAdapter;

        subject.addSearchProviders([providerConfig]);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          jasmine.any(String),
          ContentPanelComponentKey.searchBar,
          SearchBarComponent
        );
      });

      it('should register the custom results component when specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {
              componentOverride: MockSearchResultsComponent
            }
          }
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.calls.all()[3].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          MockSearchResultsComponent,
          undefined
        ]);
      });

      it('should register the default results component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {}
          }
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.calls.all()[3].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          ResultsGridComponent,
          undefined
        ]);
      });

      it('should register the results component configuration', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {
              componentConfig: { type: 'results-config' }
            }
          }
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.calls.all()[3].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          jasmine.anything(),
          { type: 'results-config' }
        ]);
      });
    });
  });

  describe('Content Search Options', () => {
    it('should expose the default content search options', () => {
      const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      spyOnProperty(configService, 'options').and.returnValue(new ContentSearchOptions());
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

      expect(subject.options).toEqual(new ContentSearchOptions());
    });
  });

  describe('Event Streams', () => {
    it('should expose an event stream that publishes the search item that was selected to be added', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.getEventObservable = jasmine.createSpy('getEventObservable')
        .withArgs(ContentSearchEventKeys.actions.addSearchItem)
        .and.returnValue(of({ id: '1' }));

      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      let addedItem;
      subject.events.searchItemAdded$.subscribe(data => addedItem = data);

      expect(addedItem).toEqual({ id: '1' });
    });

    it('should expose an event stream that requests a new item be created', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      const createNewItemObservable = of();
      eventService.getEventObservable = jasmine.createSpy('getEventObservable')
        .withArgs(ContentSearchEventKeys.actions.createNewItem)
        .and.returnValue(createNewItemObservable);

      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

      expect(subject.events.createNewItem$).toEqual(createNewItemObservable);
    });
  });
});
