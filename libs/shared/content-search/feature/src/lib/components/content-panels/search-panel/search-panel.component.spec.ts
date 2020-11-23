import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { of, EMPTY } from 'rxjs';
import { ContentProviderFacade, ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { EventEmitter } from '@angular/core';
import { ISearchPanelComponent } from '@hcworkspace/shared/content-search/ui';

describe('SearchPanelComponent', () => {
  let component: SearchPanelComponent;
  let fixture: ComponentFixture<SearchPanelComponent>;

  beforeEach(async(() => {
    const componentCreatorServiceStub = <any>{
      loadComponent() {
        return EMPTY;
      }
    };

    const contentproviderFacadeStub = <any>{
      selectedContentProvider$: EMPTY,
      contentProviders$: EMPTY,
      selectContentProvider() {}
    };

    const contentSearchFacadeStub = <any>{
      updateSearchTerm() {},
      cancelSearch() {},
      searchTerm$: EMPTY
    };

    TestBed.configureTestingModule({
      declarations: [SearchPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: ContentProviderFacade, useFactory: () => contentproviderFacadeStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the search bar component for the currently selected provider', () => {
    const contentProviderService = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
    contentProviderService.selectedContentProvider$ = of(<any>{ id: '1' });
    const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
    componentCreatorService.loadComponent = jasmine.createSpy('loadComponent').and.returnValue(EMPTY);

    component.ngOnInit();

    expect(componentCreatorService.loadComponent).toHaveBeenCalledWith(
      jasmine.any(ContentHostDirective),
      '1',
      'searchBar'
    );
  });

  describe('Search Bar Component Inputs', () => {
    it('should update the search text', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.searchTerm$ = of('Search Text');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        contentProviders: null,
        contentSourceChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.searchText).toEqual('Search Text');
    });
  });

  describe('Search Bar Component Outputs', () => {
    it('should report updates to the search term', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        contentProviders: null,
        contentSourceChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.searchTermChange.emit('search-term');

      expect(contentSearchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');
    });

    it('should ignore the search term when it is empty including whitespace', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        contentProviders: null,
        contentSourceChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.searchTermChange.emit('  ');

      expect(contentSearchFacade.updateSearchTerm).not.toHaveBeenCalled();
    });

    it('should cancel the search when the user has selected to clear the results', () => {
      const contentProviderFacade = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      contentProviderFacade.selectedContentProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const contentSearchFacade = TestBed.inject(ContentSearchFacade) as ContentSearchFacade;
      contentSearchFacade.cancelSearch = jasmine.createSpy('cancelSearch');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        contentProviders: null,
        contentSourceChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.clearSearch.emit();

      expect(contentSearchFacade.cancelSearch).toHaveBeenCalled();
    });
  });
});
