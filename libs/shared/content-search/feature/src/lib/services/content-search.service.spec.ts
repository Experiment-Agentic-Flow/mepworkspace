import { TestBed } from '@angular/core/testing';
import { ContentSearchService } from './content-search.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Guid } from 'guid-typescript';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';
import { Observable, of } from 'rxjs';
import { CatalogService } from './catalog.service';

class MockContentSearchProvider implements ContentSearchProvider {
  runSearchQuery(searchTerm: string) {
    return new Observable<any[]>();
  }
};

describe('ContentSearchService', () => {
  let catalogServiceStub: CatalogService;

  beforeEach(() => {
    const catalogServiceStub: CatalogService = <any>{
      contentCatalogs$: of(),
      selectedCatalog$: of(),
      addContentCatalog() { },
      selectContentCatalog() { }
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        ContentSearchService,
        { provide: CatalogService, useFactory: () => catalogServiceStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentSearchService);
    expect(subject).toBeTruthy();
  });

  it('should register a provider', () => {
    const subject = TestBed.get(ContentSearchService);
    const catalogServiceStub = TestBed.get(CatalogService);

    let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
    catalogServiceStub.addContentCatalog = jasmine.createSpy('addContentCatalog');
  
    subject.addContent('Provider Name', mockContentSearchProvider);

    expect(catalogServiceStub.addContentCatalog).toHaveBeenCalled();
  });

  it('should set the first provider that is registered as being selected by default', () => {
    const subject = TestBed.get(ContentSearchService);
    const catalogServiceStub = TestBed.get(CatalogService);

    let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
    catalogServiceStub.selectContentCatalog = jasmine.createSpy('selectContentCatalog');
  
    subject.addContent('Provider Name', mockContentSearchProvider);

    expect(catalogServiceStub.selectContentCatalog).toHaveBeenCalled();
  });

  it('should NOT set subsequent registered providers as being selected by default', () => {
    const subject = TestBed.get(ContentSearchService);
    const catalogServiceStub = TestBed.get(CatalogService);

    let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
    catalogServiceStub.selectContentCatalog = jasmine.createSpy('selectContentCatalog');
  
    subject.addContent('First Provider Name', mockContentSearchProvider);
    subject.addContent('Second Provider Name', mockContentSearchProvider);

    expect(catalogServiceStub.selectContentCatalog).toHaveBeenCalledTimes(1);
  });
});
