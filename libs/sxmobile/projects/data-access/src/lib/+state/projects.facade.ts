import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import { Actions, ofType } from '@ngrx/effects';
import { projectsQuery } from './projects.selectors';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import {
  FacetsItem,
  FilterType,
  IndustryType,
  PresetList,
  PurchaseList,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable()
export class SxmobileProjectsFacade {
  projectBreadcrumbs$ = this.store.select(projectsQuery.getProjectBreadcrumbs);
  allUserProjects$ = this.store.select(projectsQuery.getAllProjects);
  allUserProjectsItems$ = this.store.select(projectsQuery.getAllProjectsItems);
  allPurchaseLists$ = this.store.select(projectsQuery.getPurchaseLists);
  allPurchaseListItems$ = this.store.select(projectsQuery.getPurchaseListItems);
  allPresetLists$ = this.store.select(projectsQuery.getPresetLists);
  allPresetListItems$ = this.store.select(projectsQuery.getPresetListItems);
  allProducts$ = this.store.select(projectsQuery.getProducts);
  getActiveFilters$ = this.store.select(projectsQuery.getActiveFilters);
  getActiveFiltersCount$ = this.store.select(projectsQuery.getActiveFiltersCount);
  getFilterState$ = this.store.select(projectsQuery.getFilterState);
  getFacetsCommodity$ = this.store.select(projectsQuery.getFacetsCommodity);
  getFacetsMaterial$ = this.store.select(projectsQuery.getFacetsMaterial);
  getFacetsSize$ = this.store.select(projectsQuery.getFacetsSize);
  getFacetsManufacturer$ = this.store.select(projectsQuery.getFacetsManufacturer);
  getFacetsItemType$ = this.store.select(projectsQuery.getFacetsItemType);

  allProductsTotalItems$ = this.store.select(projectsQuery.getProductsTotalItems);
  allProductsTotalPages$ = this.store.select(projectsQuery.getProductsTotalPages);
  getProductsItemsLength$ = this.store.select(projectsQuery.getProductsItemsLength);
  selectedProject$ = this.store.select(projectsQuery.getSelectedProject);
  selectedList$ = this.store.select(projectsQuery.getSelectedList);
  presetListsIndustries$ = this.store.select(projectsQuery.getPresetListsIndustries);
  selectedPresetListsIndustry$ = this.store.select(projectsQuery.getSelectedPresetListsIndustry);
  selectedSortOrder$ = this.store.select(projectsQuery.getSelectedSortOrder);
  selectedProduct$ = this.store.select(projectsQuery.getSelectedProduct);
  getActiveMainRoute$ = this.store.select(projectsQuery.getActiveMainRoute);
  searchText$ = this.store.select(projectsQuery.getSearchText);

  isLoadPurchaseListsFailure$ = this.actions$.pipe(ofType(ProjectsActions.loadPurchaseListsFailure));
  isLoadPurchaseListsSuccess$ = this.actions$.pipe(ofType(ProjectsActions.loadPurchaseListsSuccess));
  isLoadProjectsCalled$ = this.actions$.pipe(ofType(ProjectsActions.loadProjects));
  isLoadProjectsSuccess$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsSuccess));
  isLoadProjectsFailure$ = this.actions$.pipe(ofType(ProjectsActions.loadProjectsFailure));
  isProductsSearchTriggered$ = new Subject<boolean>();
  isLoadProductsFailure$ = this.actions$.pipe(ofType(ProjectsActions.loadProductsFailure));
  isLoadProductsSuccess$ = this.actions$.pipe(ofType(ProjectsActions.loadProductsSuccess));
  isLoadProductsLoadStarted$ = this.actions$.pipe(ofType(ProjectsActions.loadProducts));
  isRefreshProductsTriggered$ = this.actions$.pipe(ofType(ProjectsActions.refreshProducts));
  navigateFromProductDetails$ = new BehaviorSubject<boolean>(false);
  isUpdateChildFiltersFailure$ = this.actions$.pipe(ofType(ProjectsActions.updateChildFiltersFailure));
  isUpdateChildFiltersEmptyResponse$ = this.actions$.pipe(ofType(ProjectsActions.updateChildFiltersEmptyResponse));

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions
  ) {}

  setProjectBreadcrumbs(projectBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(ProjectsActions.setProjectsBreadcrumbs({ projectBreadcrumbs }));
  }

  addNewBreadcrumb(projectBreadcrumb: Breadcrumb) {
    this.store.dispatch(ProjectsActions.addNewBreadcrumb({ projectBreadcrumb }));
  }

  projectBreadcrumbsChanged(index: number) {
    this.store.dispatch(ProjectsActions.projectsBreadcrumbsChanged({ index }));
  }

  loadProjects(pageNumber: number, pageSize: number) {
    this.store.dispatch(ProjectsActions.loadProjects({ pageNumber, pageSize }));
  }

  refreshPresetLists() {
    this.store.dispatch(ProjectsActions.refreshPresetLists());
  }

  refreshPurchaseLists() {
    this.store.dispatch(ProjectsActions.refreshPurchaseLists());
  }

  loadPresetLists(pageNumber: number, pageSize: number): void {
    this.store.dispatch(ProjectsActions.loadPresetLists({ pageNumber, pageSize }));
  }

  loadPurchaseLists(pageNumber: number, pageSize: number): void {
    this.store.dispatch(ProjectsActions.loadPurchaseLists({ pageNumber, pageSize }));
  }

  setSelectedProject(project: ProcurementProject): void {
    this.store.dispatch(ProjectsActions.setSelectedProject({ project }));
  }

  resetSelectedProject(): void {
    this.store.dispatch(ProjectsActions.resetSelectedProject());
  }

  setActiveMainRoute(activeMainRoute: string): void {
    this.store.dispatch(ProjectsActions.setActiveMainRoute({ activeMainRoute }));
  }

  setSelectedProduct(product: ProductItem): void {
    this.store.dispatch(ProjectsActions.setSelectedProduct({ product }));
  }

  setSelectedList(list: PurchaseList | PresetList): void {
    this.store.dispatch(ProjectsActions.setSelectedList({ list }));
  }

  changeSelectedIndustry(selectedPresetListsIndustry: IndustryType) {
    this.store.dispatch(ProjectsActions.changeSelectedIndustry({ selectedPresetListsIndustry }));
  }

  changeSelectedSortOrder(selectedSortOrder: SortOrder) {
    this.store.dispatch(ProjectsActions.changeSelectedSortOrder({ selectedSortOrder }));
  }

  setSearchText(searchText: string) {
    this.store.dispatch(ProjectsActions.setSearchText({ searchText }));
  }

  resetSearchText() {
    this.store.dispatch(ProjectsActions.resetSearchText());
  }

  applyFilterOption(items: FacetsItem[], filterType: FilterType) {
    this.store.dispatch(ProjectsActions.applyFilterOption({ items, filterType }));
  }

  applyAllFilterOptions(active: boolean, filterType: FilterType) {
    this.store.dispatch(ProjectsActions.applyAllFilterOptions({ active, filterType }));
  }

  refreshProducts() {
    this.store.dispatch(ProjectsActions.refreshProducts());
  }

  loadProducts(mode: string, searchText: string, pageSize: number, pageNumber: number) {
    this.store.dispatch(ProjectsActions.loadProducts({ mode, searchText, pageSize, pageNumber }));
  }

  updateChildFilters(
    filterType: FilterType,
    parentFilters: FilterType[],
    searchText: string,
    pageSize: number,
    pageNumber: number
  ) {
    this.store.dispatch(
      ProjectsActions.updateChildFilters({
        filterType,
        parentFilters,
        searchText,
        pageSize,
        pageNumber,
      })
    );
  }

  getProjectById(projectId: string) {
    this.store.dispatch(ProjectsActions.loadProjectById({ projectId }));
  }

  refreshFacets() {
    this.store.dispatch(ProjectsActions.refreshFacets());
  }

  clearAllFilters() {
    this.store.dispatch(ProjectsActions.clearAllFilters());
  }
}
