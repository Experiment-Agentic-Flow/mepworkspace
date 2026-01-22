import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SupportComponent } from './support.component';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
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
        provideZoneChangeDetection()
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

  // describe('findProductSuggestions', () => {
  //   it('should call searchFacade.loadProductSuggestions with trimmed query', () => {
  //     component.findProductSuggestions('  testQuery  ');
  //     expect(searchFacadeStub.loadProductSuggestions).toHaveBeenCalledWith('testQuery');
  //   });
  // });

  describe('handleSuggestions', () => {
    it('should call handleSuggestion with correct arguments', () => {
      const component = fixture.componentInstance;
      const spy = jest.spyOn(component, 'startSearchProcess');
      const event = { suggestion: 'Pipe' };

      component.handleSuggestions(event);

      expect(spy).toHaveBeenCalledWith('Pipe');
    });
  });
});
