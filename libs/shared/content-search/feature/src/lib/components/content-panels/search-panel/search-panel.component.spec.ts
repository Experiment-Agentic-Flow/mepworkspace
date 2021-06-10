import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchPanelComponent } from './search-panel.component';
import { ContentHostDirective } from '../../../directives/content-host.directive';
import { of, EMPTY } from 'rxjs';
import { SearchProviderFacade, SearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { EventEmitter } from '@angular/core';
import { ISearchPanelComponent } from '@hcworkspace/shared/content-search/ui';

describe('SearchPanelComponent', () => {
  let component: SearchPanelComponent;
  let fixture: ComponentFixture<SearchPanelComponent>;

  beforeEach(waitForAsync(() => {
    const componentCreatorServiceStub = <any>{
      loadComponent() {
        return EMPTY;
      }
    };

    const searchProviderFacadeStub = <any>{
      selectedSearchProvider$: EMPTY,
      searchProviders$: EMPTY,
      selectSearchProvider() { }
    };

    const searchFacadeStub = <any>{
      updateSearchTerm() { },
      cancelSearch() { },
      searchTerm$: EMPTY
    };

    TestBed.configureTestingModule({
      declarations: [SearchPanelComponent, ContentHostDirective],
      providers: [
        { provide: ComponentCreatorService, useFactory: () => componentCreatorServiceStub },
        { provide: SearchProviderFacade, useFactory: () => searchProviderFacadeStub },
        { provide: SearchFacade, useFactory: () => searchFacadeStub }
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
    const searchProviderService = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
    searchProviderService.selectedSearchProvider$ = of(<any>{ id: '1' });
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
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.searchTerm$ = of('Search Text');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        searchProviders: null,
        searchProviderChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      expect(mockComponent.searchText).toEqual('Search Text');
    });
  });

  describe('Search Bar Component Outputs', () => {
    it('should report updates to the search term', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        searchProviders: null,
        searchProviderChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.searchTermChange.emit('search-term');

      expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith('search-term');
    });

    it('should clear the search term when the user clicks clear', () => {
      const searchProviderFacade = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      searchProviderFacade.selectedSearchProvider$ = of(<any>{ id: '1' });
      const componentCreatorService = TestBed.inject(ComponentCreatorService) as ComponentCreatorService;
      const searchFacade = TestBed.inject(SearchFacade) as SearchFacade;
      searchFacade.updateSearchTerm = jasmine.createSpy('updateSearchTerm');

      const mockComponent = {
        searchTermChange: new EventEmitter<string>(),
        clearSearch: new EventEmitter<void>(),
        searchText: '',
        searchProviders: null,
        searchProviderChanged: new EventEmitter<string>()
      } as ISearchPanelComponent;

      componentCreatorService.loadComponent = () => of(mockComponent);
      component.ngOnInit();

      mockComponent.clearSearch.emit();

      expect(searchFacade.updateSearchTerm).toHaveBeenCalledWith("");
    });
  });
});
