import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturersComponent } from './manufacturers.component';
import { SearchSuggestionService, Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { Vendorweb3dManufacturersFacade } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { of } from 'rxjs';

@Directive({
  selector: '[mepSpinner]',
  standalone: false
})
class MepSpinnerStubDirective {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('ManufacturerComponent', () => {
  let component: ManufacturersComponent;
  let fixture: ComponentFixture<ManufacturersComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let router: Router;
  
  const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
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

  const routerStub: Partial<Router> = {
    navigateByUrl: jest.fn(),
    navigate: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManufacturersComponent, MepSpinnerStubDirective],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: Vendorweb3dManufacturersFacade, useFactory: () => manufacturersFacadeStub },
        { provide: SearchSuggestionService, useValue: searchSuggestionService },
        { provide: Router, useValue: routerStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
      get: () => of([]),
      configurable: true,
    });
    fixture = TestBed.createComponent(ManufacturersComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call "loadProducts" if searchQuery is empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = ' ';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).not.toHaveBeenCalled();
    expect(navigateByUrlSpy).not.toHaveBeenCalled();
  });

  it('should call "loadProducts" if searchQuery is not empty string', () => {
    const loadProductsSpy = jest.spyOn(searchFacade, 'loadProducts');
    const navigateByUrlSpy = jest.spyOn(routerStub, 'navigateByUrl');

    const searchQuery = 'test';

    component.startSearchProcess(searchQuery);

    expect(loadProductsSpy).toHaveBeenCalled();
    expect(navigateByUrlSpy).toHaveBeenCalled();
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
