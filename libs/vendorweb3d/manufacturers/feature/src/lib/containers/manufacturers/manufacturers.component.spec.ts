import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManufacturersComponent } from './manufacturers.component';
import { SearchSuggestionService, Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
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
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    Object.defineProperty(searchFacadeStub, 'productSuggestions$', {
      get: () => of([]),
      configurable: true,
    });
    
    jest.clearAllMocks();
    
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

  describe('onPageChange', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should call loadManufacturersData when page changes', () => {
      const loadManufacturersDataSpy = jest.spyOn(manufacturersFacadeStub, 'loadManufacturersData');
      const mockEvent = { detail: 2 } as CustomEvent;

      component.onPageChange(mockEvent);

      expect(loadManufacturersDataSpy).toHaveBeenCalledWith(2, component.manufacturersPageSize);
    });

    it('should not call loadManufacturersData when page is the same', () => {
      const loadManufacturersDataSpy = jest.spyOn(manufacturersFacadeStub, 'loadManufacturersData');
      component.currentPage = 2;
      const mockEvent = { detail: 2 } as CustomEvent;

      component.onPageChange(mockEvent);

      expect(loadManufacturersDataSpy).not.toHaveBeenCalled();
    });

    it('should update currentPage when page changes', () => {
      component.currentPage = 1;
      const mockEvent = { detail: 3 } as CustomEvent;

      component.onPageChange(mockEvent);

      expect(component.currentPage).toBe(3);
    });

    it('should call loadManufacturersData with correct pageSize', () => {
      const loadManufacturersDataSpy = jest.spyOn(manufacturersFacadeStub, 'loadManufacturersData');
      const mockEvent = { detail: 3 } as CustomEvent;

      component.onPageChange(mockEvent);

      expect(loadManufacturersDataSpy).toHaveBeenCalledWith(3, 60);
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
