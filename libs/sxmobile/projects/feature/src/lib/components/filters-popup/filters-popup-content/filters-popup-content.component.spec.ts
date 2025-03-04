import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltersPopupContentComponent } from "./filters-popup-content.component";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { MockService } from "ng-mocks";
import { BehaviorSubject, EMPTY, Subject } from "rxjs";

describe('FiltersPopupContentComponent', () => {
  let component: FiltersPopupContentComponent;
  let fixture: ComponentFixture<FiltersPopupContentComponent>;

  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedList$: EMPTY,
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    getFacetsCommodity$: EMPTY,
    getFacetsMaterial$: EMPTY,
    getFacetsSize$: EMPTY,
    getFacetsManufacturer$: EMPTY,
    getFacetsItemType$: EMPTY,
    getFilterState$: EMPTY,
    isUpdateChildFiltersFailure$: EMPTY,
    isUpdateChildFiltersEmptyResponse$: EMPTY,
    getProductsItemsLength$: EMPTY,
    isLoadProductsLoadStarted$: EMPTY,
    presetListsIndustries$: EMPTY,
    isLoadProductsSuccess$: EMPTY,
    isLoadProductsFailure$: EMPTY,
    isRefreshProductsTriggered$: EMPTY,
    searchText$: EMPTY,
    isProductsSearchTriggered$: new Subject<boolean>(),
    navigateFromProductDetails$: new BehaviorSubject<boolean>(false),
    selectedSortOrder$: EMPTY,
    allProducts$: EMPTY,
    allProductsTotalPages$: EMPTY,
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
    selectedProduct$: EMPTY,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FiltersPopupContentComponent],
      providers: [{ provide: SxmobileProjectsFacade, useFactory: () => projectsFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersPopupContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  // it('should call clearAllFilters and loadProducts when clearAllFilters is called', () => {
  //   const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
  //   const clearAllFiltersSpy = jest.spyOn(projectsFacade, 'clearAllFilters');
  //   const loadProductsSpy = jest.spyOn(component, 'loadProducts');
  //
  //   component.clearAllFilters();
  //
  //   expect(clearAllFiltersSpy).toHaveBeenCalled();
  //   expect(loadProductsSpy).toHaveBeenCalled();
  // });
});
