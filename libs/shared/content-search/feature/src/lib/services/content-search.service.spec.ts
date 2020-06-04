import { TestBed } from '@angular/core/testing';
import { ContentSearchService } from './content-search.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentSearchProvider, SearchParams, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { Observable, of } from 'rxjs';
import { ComponentRegistrationService } from './component-registration.service';
import { EventEmitter } from '@angular/core';
import { SearchBarComponent, ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentProviderConfig } from '../models/content-provider-config';

class MockContentSearchProvider implements ContentSearchProvider {
  runSearchQuery(searchparams: SearchParams) {
    return new Observable<any[]>();
  }
};

class MockSearchBarComponent implements ContentSearchBarComponent {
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

    it('should error when provider configuration is missing the component overrides property', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const config = new ContentProviderConfig();
      delete config.componentOverrides;
      expect(() => subject.addContentProvider(config)).toThrow();
    });

    it('should error when provider configuration does not specify a search provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const config = new ContentProviderConfig();
      expect(() => subject.addContentProvider(config)).toThrow();
    });
  });

  describe('AddContentProvider', () => {
    it('should register a newly added provider', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
  
      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.addContentProvider = jasmine.createSpy('addContentProvider');
      const providerConfig = new ContentProviderConfig();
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
  
      const providerConfig = new ContentProviderConfig();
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
  
      const providerConfig = new ContentProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;
      providerConfig.componentOverrides.searchBarComponent = MockSearchBarComponent;
  
      subject.addContentProvider(providerConfig);
  
      expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(jasmine.any(String), ContentPanelComponentKey.searchBar, MockSearchBarComponent);
    })
  
    it('should register the default search bar component when no override has been specified', () => {
  
      const providerfacadeStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
      providerfacadeStub.addContentProvider = () => 'provider-id';
      const componentRegistrationServiceStub = TestBed.get(ComponentRegistrationService) as ComponentRegistrationService;
      componentRegistrationServiceStub.registerComponent = jasmine.createSpy('registerComponent');
      
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
  
      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
  
      const providerConfig = new ContentProviderConfig();
      providerConfig.providerName = 'mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;
  
      subject.addContentProvider(providerConfig);
  
      expect(componentRegistrationServiceStub.registerComponent).toHaveBeenCalledWith(jasmine.any(String), ContentPanelComponentKey.searchBar, SearchBarComponent);
    })
  
    it('should NOT set subsequent registered providers as being selected by default', () => {
      const subject = TestBed.get(ContentSearchService) as ContentSearchService;
      const contentProviderStub = TestBed.get(ContentProviderFacade) as ContentProviderFacade;
  
      let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
      contentProviderStub.selectContentProvider = jasmine.createSpy('selectContentCatalog');
  
      let providerConfig = new ContentProviderConfig();
      providerConfig.providerName = 'first-mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;
  
      subject.addContentProvider(providerConfig);
      providerConfig.providerName = 'second-mock-provider';
      providerConfig.searchProvider = mockContentSearchProvider;
  
      subject.addContentProvider(providerConfig);
  
      expect(contentProviderStub.selectContentProvider).toHaveBeenCalledTimes(1);
    });
  });  
});
