import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SupportComponent } from './support.component';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { BehaviorSubject, of } from 'rxjs';
import { 
  Vendorweb3dSearchFacade, 
  SearchSuggestionService 
} from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';

describe('SupportComponent', () => {
  let component: SupportComponent;
  let fixture: ComponentFixture<SupportComponent>;
  let router: Router;
  let popupControlServiceStub: Partial<PopupControlService>;

  const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
    clearSearchResults: jest.fn(),
    loadProducts: jest.fn(),
    loadProductSuggestions: jest.fn(),
    setFiltersState: jest.fn(),
  });

  const searchSuggestionService = {
    handleSuggestionSelected: jest.fn(),
  } as any;
  
  const routerStub = { 
    navigateByUrl: jest.fn(),
    navigate: jest.fn(),
  };

  beforeEach(async () => {
    popupControlServiceStub = {
      showProductPopup: new BehaviorSubject(true),
      showDownloadsPopup: new BehaviorSubject(true),
      showSignInPopup: new BehaviorSubject(true),
      showGuestPopup: new BehaviorSubject(true),
      showRouteFolderPopup: new BehaviorSubject({ screenType: '', visible: false }),
    };

    await TestBed.configureTestingModule({
      declarations: [SupportComponent],
      providers: [
        { provide: Vendorweb3dSearchFacade, useFactory: () => searchFacadeStub },
        { provide: PopupControlService, useValue: popupControlServiceStub },
        { provide: SearchSuggestionService, useValue: searchSuggestionService },
        { provide: Router, useValue: routerStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
      get: () => of([]),
      configurable: true,
    });
    fixture = TestBed.createComponent(SupportComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();

    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to search page on startSearchProcess', () => {
    const searchKey = 'test';
    component.startSearchProcess(searchKey);
    expect(router.navigateByUrl).toHaveBeenCalledWith(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
  });

  it('should not navigate if searchKey is empty', () => {
    component.startSearchProcess('');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should initialize popup visibility observables', () => {
    component.ngOnInit();
    expect(component.isProductPopupVisible$).toBe(popupControlServiceStub.showProductPopup);
    expect(component.isDownloadsPopupVisible$).toBe(popupControlServiceStub.showDownloadsPopup);
    expect(component.isSignInPopupVisible$).toBe(popupControlServiceStub.showSignInPopup);
    expect(component.isGuestPopupVisible$).toBe(popupControlServiceStub.showGuestPopup);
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
