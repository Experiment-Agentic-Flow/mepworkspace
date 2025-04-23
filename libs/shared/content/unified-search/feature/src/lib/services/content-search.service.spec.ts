import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ContentSearchAdapter,
  ResultFilterCategory,
  SearchFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import {
  AppliedResultFilter,
  AppliedResultFilterComponent,
  AppliedResultFilterComponentConfig,
  FilterComponentConfig,
  IAppliedResultFilterPanelComponent,
  IResultFilterPanelComponent,
  ISearchFilterPanelComponent,
  ISearchPanelComponent,
  ISearchResultsPanelComponent,
  PageChangeParams,
  ResultFilterCategory,
  ResultFilterComponent,
  ResultsComponentConfig,
  ResultsGridComponent,
  SearchBarComponent,
  SearchFilterTreeComponent,
} from '@hcworkspace/shared/content/unified-search/ui';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentSearchProviderConfig } from '../models/content-search-provider-config';
import { ContentSearchEventKeys } from '../models/events/content-search-event-keys';
import { ComponentRegistrationService } from './component-registration.service';
import { ContentSearchConfigurationService } from './content-search-configuration.service';
import { ContentSearchService } from './content-search.service';
import { EventPublisherService } from './event-publisher.service';

class MockContentSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  pageSize = 7;
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
}

class MockSearchBarComponent implements ISearchPanelComponent {
  searchTermChange = new EventEmitter<string>();
  clearSearch = new EventEmitter<void>();
  searchText = '';
  searchProviderChanged: EventEmitter<string> = new EventEmitter();
  searchProviders = null;
  selectedSearchProviderId = '';
  isFilterIconVisible = false;
  isResultFilteringActive = false;
  isResultFilterApplied = false;
  isResultFilteringEnabled = false;
  hideProviderDropdown = false;
  resultFilterClicked = new EventEmitter<void>();
}

class MockSearchFilterComponent implements ISearchFilterPanelComponent {
  filters = [];
  itemExpanded = new EventEmitter<string>();
  itemCollapsed = new EventEmitter<string>();
  itemSelected = new EventEmitter<string>();
  selectionChanged = new EventEmitter<string[]>();
  selectedFilterIds = [];
  config: FilterComponentConfig;
}

class MockSearchResultsComponent implements ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged: EventEmitter<PageChangeParams>;
  pageSize: number;
  selectedItems: { id: string }[];
  selectedItemsChanged: EventEmitter<{ id: string }[]>;
  selectionChanged: EventEmitter<string[]>;
  pageNumber: number;
  paginationMode: 'client' | 'server';
  totalCount: number;
  clearSearchResults: () => void;
  setSearchResults: (results: any[]) => void;
  setPagedSearchResults: (results: any[], pageNumber: number, totalCount: number) => void;
  componentBusyChange: EventEmitter<boolean>;
  rowDblClicked: EventEmitter<any>;
  enableColumnFilter: true;
  enableMultiSelect: false;
  showBeginYourSearchImage: true;
  showNothingToSearchForImage: false;
  showSelectedItemHasNoResultsImage: false;
  filterCategories: [];
  selectedFilterCategories: [];
  resultFilterCategoriesLoading: false;
  resultFiltersApplied: EventEmitter<ResultFilterCategory[]>;
}

class MockResultFilterPanelComponent implements IResultFilterPanelComponent {
  close: EventEmitter<any>;
  filterCategories: ResultFilterCategory[];
  isLoading: boolean;
  resultFiltersApplied: EventEmitter<ResultFilterCategory[]>;
}

class MockAppliedResultFilterPanelComponent implements IAppliedResultFilterPanelComponent {
  filterSelected: EventEmitter<string>;
  clearAllFilters: EventEmitter<void>;
  appliedResultFilters: AppliedResultFilter[];
}

class MockProviderConfig implements ContentSearchProviderConfig {
  providerKey = '';
  providerName = '';
  searchAdapter = undefined;
  components = {
    searchComponent: {
      componentOverride: undefined,
      componentConfig: undefined,
    },
    resultsComponent: {
      componentConfig: undefined,
    },
    filterComponent: {
      componentOverride: undefined,
      componentConfig: undefined,
    },
  };
}

describe('ContentSearchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const searchProviderFacadeStub = MockService(SearchProviderFacade, {
      searchProviders$: of([]),
      selectedSearchProviderId$: of(''),
      selectedSearchProvider$: EMPTY,
    });
    const componentRegistrationServiceStub = MockService(ComponentRegistrationService);
    const eventPublisherServiceStub = MockService(EventPublisherService);
    const configurationServiceStub = MockService(ContentSearchConfigurationService);
    const searchFacadeStub = MockService(SearchFacade);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentSearchService,
        { provide: SearchFacade, useFactory: () => searchFacadeStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: ComponentRegistrationService, useFactory: () => componentRegistrationServiceStub },
        { provide: EventPublisherService, useFactory: () => eventPublisherServiceStub },
        { provide: ContentSearchConfigurationService, useFactory: () => configurationServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentSearchService);
    expect(subject).toBeTruthy();
  });

  describe('clearSelectedResults ', () => {
    it('should clear the selected search results', () => {
      const searchFacade = TestBed.inject(SearchFacade);
      searchFacade.clearSelectedSearchResults = jest.fn().mockName('clearSelectedSearchResults');
      const subject = TestBed.inject(ContentSearchService);

      subject.clearSelectedResults();

      expect(searchFacade.clearSelectedSearchResults).toHaveBeenCalled();
    });
  });

  describe('AddSearchProviders', () => {
    it('should check that at least one provider configuration has been specified', () => {
      const subject = TestBed.inject(ContentSearchService);
      expect(() => subject.addSearchProviders(undefined)).toThrowError(
        'Missing provider configuration: At least one provider must be specified'
      );
      expect(() => subject.addSearchProviders([])).toThrowError(
        'Missing provider configuration: At least one provider must be specified'
      );
    });

    it('should check that each of the specified provider configurations are valid', () => {
      const configService = TestBed.inject(ContentSearchConfigurationService) as ContentSearchConfigurationService;
      configService.validateProviderConfig = jest.fn().mockName('validateProviderConfig');
      const subject = TestBed.inject(ContentSearchService);

      const providerConfig = new MockProviderConfig();
      providerConfig.providerName = 'mock-provider';

      subject.addSearchProviders([providerConfig]);

      expect(configService.validateProviderConfig).toHaveBeenCalledWith(providerConfig);
    });

    it('should register all specified search providers', () => {
      const subject = TestBed.inject(ContentSearchService);
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.addSearchProvider = jest.fn().mockName('addSearchProvider');

      const providerConfigA = new MockProviderConfig();
      providerConfigA.providerName = 'mock-provider';
      providerConfigA.providerKey = 'mock-provider-key';
      providerConfigA.searchAdapter = mockContentSearchAdapter;

      const providerConfigB = new MockProviderConfig();
      providerConfigB.providerName = 'mock-provider-a';
      providerConfigB.providerKey = 'mock-provider-b-key';
      providerConfigB.searchAdapter = mockContentSearchAdapter;

      const providerConfigs = [providerConfigA, providerConfigB];

      subject.addSearchProviders(providerConfigs);

      expect(searchProviderStub.addSearchProvider).toHaveBeenCalledWith(
        'mock-provider',
        'mock-provider-key',
        mockContentSearchAdapter
      );
    });

    it('should select the first provider that is registered as being selected by default when no selectedProvider has been specified', () => {
      const subject = TestBed.inject(ContentSearchService);
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.selectSearchProvider = jest.fn().mockName('selectSearchProvider');

      const providerConfigA = new MockProviderConfig();
      providerConfigA.providerName = 'mock-provider';
      providerConfigA.providerKey = 'key';
      providerConfigA.searchAdapter = mockContentSearchAdapter;

      const providerConfigB = new MockProviderConfig();
      providerConfigB.providerName = 'mock-provider-2';
      providerConfigB.providerKey = 'key-2';
      providerConfigB.searchAdapter = mockContentSearchAdapter;

      searchProviderStub.addSearchProvider = jest
        .fn()
        .mockName('addSearchProvider')
        .mockImplementation((providerName, providerKey, searchAdapter) => {
          if (providerName === 'mock-provider' && providerKey === 'key' && searchAdapter === mockContentSearchAdapter) {
            return '1';
          } else if (
            providerName === 'mock-provider-2' &&
            providerKey === 'key-2' &&
            searchAdapter === mockContentSearchAdapter
          ) {
            return '2';
          }
        });

      subject.addSearchProviders([providerConfigA, providerConfigB]);

      expect(searchProviderStub.selectSearchProvider).toHaveBeenCalledWith('1');
    });

    it('should set the provider as selected when specified', () => {
      const subject = TestBed.inject(ContentSearchService);
      const searchProviderStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderStub.addSearchProvider = () => '2';

      const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();
      searchProviderStub.selectSearchProvider = jest.fn().mockName('selectSearchProvider');

      const providerConfigA = new MockProviderConfig();
      providerConfigA.providerName = 'mock-provider';
      providerConfigA.providerKey = 'key';
      providerConfigA.searchAdapter = mockContentSearchAdapter;

      const providerConfigB = new MockProviderConfig();
      providerConfigB.providerName = 'mock-provider-2';
      providerConfigB.providerKey = 'key-2';
      providerConfigB.searchAdapter = mockContentSearchAdapter;

      subject.addSearchProviders([providerConfigA, providerConfigB], 'key-2');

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
        componentRegistrationServiceStub.registerComponent = jest.fn().mockName('registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchAdapter = mockContentSearchAdapter;
        providerConfig.components.searchComponent.componentOverride = MockSearchBarComponent;

        subject.addSearchProviders([providerConfig]);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          expect.any(String),
          ContentPanelComponentKey.searchBar,
          MockSearchBarComponent,
          undefined
        );
      });

      it('should register the default search bar component when no custom search bar has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        componentRegistrationServiceStub.registerComponent = jest.fn().mockName('registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = new MockProviderConfig();
        providerConfig.providerName = 'mock-provider';
        providerConfig.searchAdapter = mockContentSearchAdapter;
        providerConfig.components.searchComponent = undefined;

        subject.addSearchProviders([providerConfig]);

        expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(
          expect.any(String),
          ContentPanelComponentKey.searchBar,
          SearchBarComponent,
          undefined
        );
      });

      it('should register the default search filter component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[1]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.searchFilter,
          SearchFilterTreeComponent,
          undefined,
        ]);
      });

      it('should register the search filter component configuration', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {
              componentConfig: { heading: 'Filter title' },
            },
            breadcrumbComponent: {},
            resultsComponent: {},
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[1]).toEqual([
          'provider-id',
          ContentPanelComponentKey.searchFilter,
          expect.anything(),
          { heading: 'Filter title' },
        ]);
      });

      it('should register the custom search filter component when specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {
              componentOverride: MockSearchFilterComponent,
            },
            breadcrumbComponent: {},
            resultsComponent: {},
            resultFilterComponent: {},
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        console.log(registerSpy.mock.calls[1]);
        expect(registerSpy.mock.calls[1]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.searchFilter,
          MockSearchFilterComponent,
          undefined,
        ]);
      });

      it('should register the custom results component when specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {
              componentOverride: MockSearchResultsComponent,
            },
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[3]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.searchResults,
          MockSearchResultsComponent,
          undefined,
        ]);
      });

      it('should register the default results component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[3]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.searchResults,
          ResultsGridComponent,
          undefined,
        ]);
      });

      it('should register the results component configuration', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {
              componentConfig: { type: 'results-config' },
            },
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[3]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.searchResults,
          expect.anything(),
          { type: 'results-config' },
        ]);
      });

      it('should register the custom result filter panel component when specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
            resultFilterComponent: { componentOverride: MockResultFilterPanelComponent },
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[4]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.resultFilter,
          MockResultFilterPanelComponent,
        ]);
      });

      it('should register the default result filter component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
            resultFilterComponent: {},
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[4]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.resultFilter,
          ResultFilterComponent,
        ]);
      });

      it('should register the custom applied result filter panel component when specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
            resultFilterComponent: {},
            appliedResultFilterComponent: { componentOverride: MockAppliedResultFilterPanelComponent },
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[5]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.appliedResultFilter,
          MockAppliedResultFilterPanelComponent,
          undefined,
        ]);
      });

      it('should register the default applied result filter component when no custom search results component has been specified', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
            resultFilterComponent: {},
            appliedResultFilterComponent: {},
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[5]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.appliedResultFilter,
          AppliedResultFilterComponent,
          undefined,
        ]);
      });

      it('should register the default applied result filter component with component configuration', () => {
        const providerfacadeStub = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
        providerfacadeStub.addSearchProvider = () => 'provider-id';
        const componentRegistrationServiceStub = TestBed.inject(
          ComponentRegistrationService
        ) as ComponentRegistrationService;
        const registerSpy = jest.spyOn(componentRegistrationServiceStub, 'registerComponent');

        const subject = TestBed.inject(ContentSearchService);

        const mockContentSearchAdapter: MockContentSearchAdapter = new MockContentSearchAdapter();

        const componentConfig = {
          showChipClearButton: true,
          chipBackgroundColor: '#FFFFFF',
          chipTextColor: '#FFFFFF',
        } as AppliedResultFilterComponentConfig;
        const providerConfig = {
          providerName: 'mock-provider',
          searchAdapter: mockContentSearchAdapter,
          components: {
            searchComponent: {},
            filterComponent: {},
            breadcrumbComponent: {},
            resultsComponent: {},
            resultFilterComponent: {},
            appliedResultFilterComponent: { componentConfig },
          },
        };
        subject.addSearchProviders([<any>providerConfig]);

        expect(registerSpy.mock.calls[5]).toEqual([
          expect.any(String),
          ContentPanelComponentKey.appliedResultFilter,
          AppliedResultFilterComponent,
          componentConfig,
        ]);
      });
    });
  });

  describe('Event Streams', () => {
    it('should expose an event stream that publishes the search items that were selected to be added', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.getEventObservable = jest
        .fn()
        .mockName('getEventObservable')
        .mockImplementation((key) => {
          if (key === ContentSearchEventKeys.actions.addSearchItems) {
            return of({ id: '1' });
          }
        });

      const subject = TestBed.inject(ContentSearchService);
      let addedItem;
      subject.events.searchItemsAdded$.subscribe((data) => (addedItem = data));

      expect(addedItem).toEqual({ id: '1' });
    });

    it('should expose an event stream that requests a new item be created', () => {
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      const createNewItemObservable = of();
      eventService.getEventObservable = jest
        .fn()
        .mockName('getEventObservable')
        .mockImplementation((key) => {
          if (key === ContentSearchEventKeys.actions.createNewItem) {
            return createNewItemObservable;
          }
        });

      const subject = TestBed.inject(ContentSearchService);

      expect(subject.events.createNewItem$).toEqual(createNewItemObservable);
    });

    it('should expose an event stream that publishes the search item that was selected in the grid', () => {
      const expectedSelectedItem = { id: '1' };
      const eventService = TestBed.inject(EventPublisherService) as EventPublisherService;
      eventService.getEventObservable = jest
        .fn()
        .mockName('getEventObservable')
        .mockImplementation((key) => {
          if (key === ContentSearchEventKeys.actions.selectedItem) {
            return of(expectedSelectedItem);
          }
        });

      const subject = TestBed.inject(ContentSearchService);
      let selectedItem;
      subject.events.selectedItem$.subscribe((data) => (selectedItem = data));

      expect(selectedItem).toEqual(expectedSelectedItem);
    });
  });
});
