import { TestBed } from '@angular/core/testing';
import { ContentSearchService } from './content-search.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  ContentSearchProvider,
  SearchParams,
  ContentProviderFacade,
  PagedSearchParams,
  PagedSearchResults
} from '@hcworkspace/shared/content-search/data-access';
import { Observable, of } from 'rxjs';
import { ComponentRegistrationService } from './component-registration.service';
import { EventEmitter } from '@angular/core';
import {
  SearchBarComponent,
  ResultsComponentConfig,
  ISearchPanelComponent,
  ISearchResultsPanelComponent,
  ResultsGridComponent,
  PageChangeParams
} from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentProviderConfig } from '../models/content-provider-config';
import { EventPublisherService } from './event-publisher.service';
import { ContentSearchOptions } from '../models/content-search-options';
import { ContentSearchEventKeys } from '../models/content-search-event-keys';

class MockContentSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'server';
  pageSize = 7;

  runSearchQuery(searchparams: SearchParams) {
    return new Observable<any[]>();
  }
  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    return new Observable<PagedSearchResults>();
  }
}

class MockSearchBarComponent implements ISearchPanelComponent {
  searchTermChange = new EventEmitter<string>();
  clearSearch = new EventEmitter<void>();
  searchText = '';
}

class MockProviderConfig extends ContentProviderConfig { }

class MockSearchResultsComponent implements ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged: EventEmitter<PageChangeParams>;
  pageSize: number;
  selectionChanged: EventEmitter<string[]>;
  pageNumber: number;
  paginationMode: 'client'|'server';
  totalCount: number;
  setSearchResults: (results: any[]) => void;
  setPagedSearchResults: (results: any[], pageNumber: number, totalCount: number) => void;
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
      registerComponent() { }
    };

    const eventPublisherService = { }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentSearchService,
        { provide: ContentProviderFacade, useFactory: () => contentProviderFacadeStub },
        { provide: ComponentRegistrationService, useFactory: () => componentRegistrationServiceStub },
        { provide: EventPublisherService, useFactory: () => eventPublisherService },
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
      expect(() => subject.addContentProvider(undefined)).toThrowError('Invalid provider configuration');
    });

    it('should error when provider configuration does not specify a name for the provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      const providerConfig = new MockProviderConfig();
      expect(() => subject.addContentProvider(providerConfig)).toThrowError(
        'Invalid provider configuration. A name for the provider must be specified'
      );
    });

    it('should error when provider configuration does not specify a search provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'MockProvider';

      expect(() => subject.addContentProvider(providerConfig)).toThrowError(
        'Invalid provider configuration. No search provider'
      );
    });

    it('should error when provider specifies client pagination, but does not provide runSearchQuery()', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'MockProvider';
      providerConfig.searchProvider = {
        paginationMode: 'client'
      }

      expect(() => subject.addContentProvider(providerConfig)).toThrowError(
        'Invalid provider configuration. A client provider must be specified'
      );
    });

    it('should error when provider specifies server pagination, but does not provide runPagedSearchQuery()', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'MockProvider';
      providerConfig.searchProvider = {
        paginationMode: 'server'
      }

      expect(() => subject.addContentProvider(providerConfig)).toThrowError(
        'Invalid provider configuration. A paged provider must be specified'
      );
    });
  });

  describe('AddContentProvider', () => {
    it('should register a newly added provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;

      const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.addContentProvider = jasmine.createSpy('addContentProvider');
      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.addContentProvider).toHaveBeenCalledWith('mock-provider', mockContentSearchProvider);
    });

    it('should set the first provider that is registered as being selected by default', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;

      const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentProvider');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalled();
    });

    it('should NOT set subsequent registered providers as being selected by default', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;

      const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentCatalog');

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'first-mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);
      providerConfig.providerName = 'second-mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;

      subject.addContentProvider(providerConfig);

      expect(contentProviderStub.selectContentProvider).toHaveBeenCalledTimes(1);
    });

    describe('Component Registration', () => {
      it('should register the custom search bar component when specified', () => {
        const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.get(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

        const subject = TestBed.get(ContentSearchService) as ContentSearchService;

        const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchProvider = mockContentSearchProvider;
        providerConfig.components.searchComponent.componentOverride = MockSearchBarComponent;

        subject.addContentProvider(providerConfig);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          jasmine.any(String),
          ContentPanelComponentKey.searchBar,
          MockSearchBarComponent
        );
      });

      it('should register the default search bar component when no custom search bar has been specified', () => {
        const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.get(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');

        const subject = TestBed.get(ContentSearchService) as ContentSearchService;

        const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchProvider = mockContentSearchProvider;

        subject.addContentProvider(providerConfig);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          jasmine.any(String),
          ContentPanelComponentKey.searchBar,
          SearchBarComponent
        );
      });

      it('should register the custom results component when specified', () => {
        const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.get(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.get(ContentSearchService) as ContentSearchService;

        const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

        const providerConfig = {
          providerName: 'mock-provider',
          searchProvider: mockContentSearchProvider,
          components: {
            searchComponent: {},
            resultsComponent: {
              componentOverride: MockSearchResultsComponent
            }
          }
        };
        subject.addContentProvider(<any>providerConfig);

        expect(registerSpy.calls.all()[1].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          MockSearchResultsComponent,
          undefined
        ]);
      });

      it('should register the default results component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.get(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.get(ContentSearchService) as ContentSearchService;

        const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

        const providerConfig = {
          providerName: 'mock-provider',
          searchProvider: mockContentSearchProvider,
          components: {
            searchComponent: {},
            resultsComponent: {}
          }
        };
        subject.addContentProvider(<any>providerConfig);

        expect(registerSpy.calls.all()[1].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          ResultsGridComponent,
          undefined
        ]);
      });

      it('should register the results component configuration', () => {
        const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
        providerfacadeStub.addContentProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.get(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.get(ContentSearchService) as ContentSearchService;

        const mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();

        const providerConfig = {
          providerName: 'mock-provider',
          searchProvider: mockContentSearchProvider,
          components: {
            searchComponent: {},
            resultsComponent: {
              componentConfig: { type: 'results-config' }
            }
          }
        };
        subject.addContentProvider(<any>providerConfig);

        expect(registerSpy.calls.all()[1].args).toEqual([
          jasmine.any(String),
          ContentPanelComponentKey.searchResults,
          jasmine.anything(),
          { type: 'results-config' }
        ]);
      });
    });
  });

  describe('Content Search Options', () => {
    it('should set the configured content search options', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const options = new ContentSearchOptions();
      subject.setContentSearchOptions(new ContentSearchOptions())

      expect(subject.options).toEqual(options);
    });

    it('should throw an error if content search options have not been provided', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      
      expect(() => subject.options).toThrowError(
        'Content Search Options are missing. Provide via setContentSearchOptions.'
      );
    });
  });

  describe('Event Streams', () => {
    it('should expose an event stream that publishes the search item that was selected to be added', () => {
      const eventService = TestBed.get(EventPublisherService) as EventPublisherService;
      eventService.getEventObservable = jasmine.createSpy('getEventObservable')
        .withArgs(ContentSearchEventKeys.actions.addSearchItem)
        .and.returnValue(of({ id: '1'}));

      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      let addedItem;
      subject.events.searchItemAdded$.subscribe(data => addedItem = data);

      expect(addedItem).toEqual({ id: '1'});
    });

    it('should expose an event stream that requests a new item be created', () => {
      const eventService = TestBed.get(EventPublisherService) as EventPublisherService;
      const createNewItemObservable = of();
      eventService.getEventObservable = jasmine.createSpy('getEventObservable')
        .withArgs(ContentSearchEventKeys.actions.createNewItem)
        .and.returnValue(createNewItemObservable);

      const subject = TestBed.get(ContentSearchService) as ContentSearchService;

      expect(subject.events.createNewItem$).toEqual(createNewItemObservable);
    });
  });
});
