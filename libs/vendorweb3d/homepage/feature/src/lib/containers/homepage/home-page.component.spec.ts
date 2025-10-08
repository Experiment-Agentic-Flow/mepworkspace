import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageComponent } from './home-page.component';
import { HomePageHeaderComponent } from '../../components/home-page-header/home-page-header.component';
import { HomePageFooterComponent } from '../../components/home-page-footer/home-page-footer.component';
import { HomePageContentComponent } from '../../components/home-page-content/home-page-content.component';
import { HomePageBannerComponent } from '../../components/home-page-banner/home-page-banner.component';
import { SearchBarComponent } from '@hcworkspace/vendorweb3d/shared/feature';
import { 
  Vendorweb3dSearchFacade,
  SearchSuggestionService
 } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockComponent, MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Vendorweb3dHomePageFacade } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { of } from 'rxjs';

@Directive({
  selector: '[mepSpinner]',
  standalone: false
})
class MepSpinnerStubDirective {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;
  let router: Router;

  const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
    clearSearchResults: jest.fn(),
    loadProducts: jest.fn(),
    loadProductSuggestions: jest.fn(),
    setFiltersState: jest.fn(),
  });

  const searchSuggestionService = {
    handleSuggestionSelected: jest.fn(),
  } as any;

  const manufacturersFacadeStub = MockService(Vendorweb3dManufacturersFacade, {
    loadManufacturersData: jest.fn(),
  });

  const homePageFacadeStub = MockService(Vendorweb3dHomePageFacade, {
    loadCategoriesData: jest.fn(),
  });

  const routerStub = { 
    navigateByUrl: jest.fn(),
    navigate: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [
        HomePageComponent,
        MepSpinnerStubDirective,
        MockComponent(HomePageHeaderComponent),
        MockComponent(HomePageFooterComponent),
        MockComponent(HomePageContentComponent),
        MockComponent(SearchBarComponent),
        MockComponent(HomePageBannerComponent),
      ],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: Vendorweb3dManufacturersFacade, useFactory: () => manufacturersFacadeStub },
        { provide: Vendorweb3dHomePageFacade, useFactory: () => homePageFacadeStub },
        { provide: SearchSuggestionService, useValue: searchSuggestionService },
        { provide: Router, useValue: routerStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
      get: () => of([]),
      configurable: true,
    });
    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to search page with searchKey and mode when searchKey is not empty', () => {
    const searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(router.navigateByUrl).toHaveBeenCalledWith(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
  });

  it('should not navigate when searchKey is empty', () => {
    const searchKey = ' ';
    component.startSearchProcess(searchKey);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  describe('subscribeToProductSuggestions', () => {
    it('should set productSuggestions from productSuggestions$ observable', () => {
      const mockSuggestions = [
        { description: 'Product 1' },
        { description: 'Product 2' }
      ];
      Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
        get: () => of(mockSuggestions),
        configurable: true,
      });

      component.subscribeToProductSuggestions();

      expect(component.productSuggestions).toEqual(['Product 1', 'Product 2']);
    });

    it('should set productSuggestions to empty array if observable emits empty', () => {
      Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
        get: () => of([]),
        configurable: true,
      });
      component.subscribeToProductSuggestions();
      expect(component.productSuggestions).toEqual([]);
    });
  });

  describe('findProductSuggestions', () => {
    it('should call searchFacade.loadProductSuggestions with trimmed query', () => {
      component.findProductSuggestions('  testQuery  ');
      expect(searchFacadeStub.loadProductSuggestions).toHaveBeenCalledWith('testQuery');
    });
  });

  describe('handleSuggestions', () => {
    it('should call handleSuggestionSelected on SearchSuggestionService with correct arguments', () => {
      const event = {
        suggestion: 'Pipe (categories)',
        filters: {
          categories: [{ name: 'Pipe', value: 'pipe', count: 1 }],
          manufacturers: [],
          materials: [],
          installTypes: [],
          productTypes: [],
          materialSchedule: [],
          pressureClass: []
        },
        filtersState: {
          categories: '',
          manufacturers: '',
          materials: '',
          installTypes: '',
          productTypes: '',
          path: '',
          manufProductLine: 0,
          materialSchedule: '',
          pressureClass: '',
          touched: false
        }
      };

      component.handleSuggestions(event);

      expect(searchSuggestionService.handleSuggestionSelected).toHaveBeenCalled();
      const args = searchSuggestionService.handleSuggestionSelected.mock.calls[0];
      expect(args[0]).toBe(event.suggestion);
      expect(args[1]).toBe(event.filters);
      expect(args[2]).toBe(event.filtersState);

      const state = { ...event.filtersState, categories: 'pipe', touched: true };
      args[3](state);
      expect(searchFacadeStub.setFiltersState).toHaveBeenCalledWith(state);

      args[4]('categories', 'pipe');
      expect(router.navigate).toHaveBeenCalledWith(['/search'], {
        queryParams: { searchKey: 'Pipe', categories: 'pipe', mode: 'filter' },
        queryParamsHandling: 'merge'
      });

      component.startSearchProcess = jest.fn();
      args[5]('searchTerm');
      expect(component.startSearchProcess).toHaveBeenCalledWith('searchTerm');
    });
  });

  describe('getSuggestionPrefix', () => {
    it('should return the part before the parenthesis, trimmed', () => {
      expect(component['getSuggestionPrefix']('Pipe (categories)')).toBe('Pipe');
      expect(component['getSuggestionPrefix']('  Pipe   (categories)')).toBe('Pipe');
      expect(component['getSuggestionPrefix']('Pipe')).toBe('Pipe');
    });
  });
});
