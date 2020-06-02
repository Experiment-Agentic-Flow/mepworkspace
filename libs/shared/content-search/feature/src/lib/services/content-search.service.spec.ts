// import { TestBed } from '@angular/core/testing';
// import { ContentSearchService } from './content-search.service';
// import { HttpClientTestingModule } from '@angular/common/http/testing';
// import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
// import { Observable, of } from 'rxjs';
// import { CatalogService } from './catalog.service';
// import { ComponentRegistrationService } from './component-registration.service';
// import { EventEmitter } from '@angular/core';
// import { SearchBarComponent, ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';

// class MockContentSearchProvider implements ContentSearchProvider {
//   runSearchQuery(searchparams: SearchParams) {
//     return new Observable<any[]>();
//   }
// };

// class MockSearchBarComponent implements ContentSearchBarComponent {
//   searchTermChange = new EventEmitter();
// }

// describe('ContentSearchService', () => {
//   let registeredComponents: { parentId: string, componentKey: string, component: any }[];

//   beforeEach(() => {
//     registeredComponents = [];
//     const catalogServiceStub: CatalogService = <any>{
//       contentCatalogs$: of(),
//       selectedCatalog$: of(),
//       addContentCatalog() { },
//       selectContentCatalog() { }
//     };

//     const componentRegistrationServiceStub: ComponentRegistrationService = <any>{
//       registerComponent(_parentId: string, _componentKey: string, _component: any) {
//         registeredComponents.push({ parentId: _parentId, component: _component, componentKey: _componentKey });
//       }
//     }
    
//     TestBed.configureTestingModule({
//       imports: [
//         HttpClientTestingModule,
//       ],
//       providers: [
//         ContentSearchService,
//         { provide: CatalogService, useFactory: () => catalogServiceStub },
//         { provide: ComponentRegistrationService, useFactory: () => componentRegistrationServiceStub }
//       ]
//     });
//   });

//   it('should be created', () => {
//     const subject = TestBed.get(ContentSearchService);
//     expect(subject).toBeTruthy();
//   });

//   it('should register a provider', () => {
//     const subject = TestBed.get(ContentSearchService);
//     const catalogServiceStub = TestBed.get(CatalogService);

//     let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
//     catalogServiceStub.addContentCatalog = jasmine.createSpy('addContentCatalog');

//     subject.addContent('Provider Name', mockContentSearchProvider);

//     expect(catalogServiceStub.addContentCatalog).toHaveBeenCalled();
//   });

//   it('should set the first provider that is registered as being selected by default', () => {
//     const subject = TestBed.get(ContentSearchService);
//     const catalogServiceStub = TestBed.get(CatalogService);

//     let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
//     catalogServiceStub.selectContentCatalog = jasmine.createSpy('selectContentCatalog');

//     subject.addContent('Provider Name', mockContentSearchProvider);

//     expect(catalogServiceStub.selectContentCatalog).toHaveBeenCalled();
//     expect(registeredComponents.length).toBe(1);
//     expect(registeredComponents[0].parentId).toBeDefined();
//     expect(registeredComponents[0].componentKey).toBe(ContentComponentKey.searchBar);
//     expect(registeredComponents[0].component).toBe(SearchBarComponent);
//   });

//   it('should check override default component', () => {
//     const subject = TestBed.get(ContentSearchService);

//     let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
//     let contentProviderOptions = new ContentProviderOptions();
//     contentProviderOptions.componentOverrides.searchBarComponent = MockSearchBarComponent;

//     subject.addContent('Provider Name', mockContentSearchProvider, contentProviderOptions);
//     expect(registeredComponents.length).toBe(1);
//     expect(registeredComponents[0].parentId).toBeDefined();
//     expect(registeredComponents[0].componentKey).toBe(ContentComponentKey.searchBar);
//     expect(registeredComponents[0].component).toBe(MockSearchBarComponent);
//   })

//   it('should NOT set subsequent registered providers as being selected by default', () => {
//     const subject = TestBed.get(ContentSearchService);
//     const catalogServiceStub = TestBed.get(CatalogService);

//     let mockContentSearchProvider: MockContentSearchProvider = new MockContentSearchProvider();
//     catalogServiceStub.selectContentCatalog = jasmine.createSpy('selectContentCatalog');

//     subject.addContent('First Provider Name', mockContentSearchProvider);
//     subject.addContent('Second Provider Name', mockContentSearchProvider);

//     expect(catalogServiceStub.selectContentCatalog).toHaveBeenCalledTimes(1);
//   });
// });
