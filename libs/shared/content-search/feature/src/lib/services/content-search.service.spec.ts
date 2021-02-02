import { TestBed } from '@angular/core/testing';
import { ContentSearchService } from './content-search.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  ContentSearchAdapter,
  ContentProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { of } from 'rxjs';
import { ComponentRegistrationService } from './component-registration.service';
import { EventEmitter, Type } from '@angular/core';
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
  contentProviders = null ;
  selectedContentProviderId = '';
}

class MockSearchResultsComponent implements ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged: EventEmitter<PageChangeParams>;
  pageSize: number;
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
    const contentProviderFacadeStub: ContentProviderFacade = <any>{
      contentProviders$: of([]),
      selectedContentProviderId$: of(''),
      selectedContentProvider$: of(),
      addContentProvider() { },
      addContentProviders() { },
      removeContentProviders() {},
      selectContentProvider() { }
    };

    const componentRegistrationServiceStub: ComponentRegistrationService = <any>{
      registerComponent() { }
    };

    const eventPublisherServiceStub = {}

    const configurationServiceStub = {
      get options() { return undefined; },
      validateProviderConfig() { }
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentSearchService,
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacadeStub },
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

  describe('AddContentProviders', () => {
    it('should call addContentProvider for every provider in the list', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      contentProviderStub.addContentProvider  = jasmine.createSpy('addContentProvider');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'mock-provider-key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      const providerConfigs = [providerConfig];

      subject.addContentProviders(providerConfigs);

      expect(contentProviderStub.addContentProvider).toHaveBeenCalledWith('mock-provider', 'mock-provider-key', mockContentSearchAdapter);
    });
  });

  describe('AddContentProvider', () => {
    it('should check that the specified provider configuration is valid', () => {
      const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      configService.validateProviderConfig = jasmine.createSpy('validateProviderConfig');
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';

      subject.addContentProvider(providerConfig);

      expect(configService.validateProviderConfig).toHaveBeenCalledWith(providerConfig);
    });

    it('should register a newly added provider', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      contentProviderStub.addContentProvider = jasmine.createSpy('addContentProvider');
      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'mock-provider-key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.addContentProvider).toHaveBeenCalledWith('mock-provider', 'mock-provider-key', mockContentSearchAdapter);
    });

    it('should NOT re-register providers that have already been added', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderStub.contentProviders$ = of(<any>[{ name: 'mock-provider'}]);
      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      contentProviderStub.addContentProvider = jasmine.createSpy('addContentProvider');
      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.providerKey = 'mock-provider-key';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.addContentProvider).not.toHaveBeenCalled();
    });

    it('should select a provider that has already been added if there is no provider selected', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderStub.contentProviders$ = of(<any>[{ id: 'provider-id', name: 'mock-provider' }]);
      contentProviderStub.selectedContentProviderId$ = of('');
      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentProvider');
      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalledWith('provider-id');
    });

    it('should set the first provider that is registered as being selected by default', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentProvider');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalled();
    });

    it('should NOT set subsequent registered providers as being selected by default', () => {
      const subject = TestBed.inject(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentCatalog');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'first-mock-provider';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addContentProvider(providerConfig);
      providerConfig.providerName = 'second-mock-provider';
      providerConfig.searchAdapter = mockContentSearchAdapter;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalledTimes(1);
    });

    describe('Component Registration', () => {
      it('should register the custom search bar component when specified', () => {
        const providerfacadeStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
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

        subject.addContentProvider(providerConfig);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          jasmine.any(String),
          ContentPanelComponentKey.searchBar,
          MockSearchBarComponent
        );
      });

      it('should register the default search bar component when no custom search bar has been specified', () => {
        const providerfacadeStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

        const subject = TestBed.inject(ContentSearchService) as ContentSearchService;

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchAdapter = mockContentSearchAdapter;

        subject.addContentProvider(providerConfig);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          jasmine.any(String),
          ContentPanelComponentKey.searchBar,
          SearchBarComponent
        );
      });

      it('should register the custom results component when specified', () => {
        const providerfacadeStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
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
        subject.addContentProvider(<any>providerConfig);

        expect(registerSpy.calls.all()[3].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          MockSearchResultsComponent,
          undefined
        ]);
      });

      it('should register the default results component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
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
        subject.addContentProvider(<any>providerConfig);

        expect(registerSpy.calls.all()[3].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          ResultsGridComponent,
          undefined
        ]);
      });

      it('should register the results component configuration', () => {
        const providerfacadeStub = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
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
        subject.addContentProvider(<any>providerConfig);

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
