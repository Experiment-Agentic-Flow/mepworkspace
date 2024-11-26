import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import { Actions, ofType } from '@ngrx/effects';
import { projectsQuery } from './projects.selectors';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import {
  FacetsItem,
  IndustryType,
  PresetList,
  PurchaseList,
  RequisitionStatuses,
  SortOrder,
  UpdateFacets,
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
  commodity$ = this.store.select(projectsQuery.getFacetsCommodity);
  getActiveCommodity$ = this.store.select(projectsQuery.getActiveCommodity);
  getActiveMaterial$ = this.store.select(projectsQuery.getActiveMaterial);
  getActiveSize$ = this.store.select(projectsQuery.getActiveSize);
  dropdownButtons$ = this.store.select(projectsQuery.getListDropdownButtons);
  allProductsItems$ = this.store.select(projectsQuery.getProductsItems);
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
  getRequisitionItems$ = this.store.select(projectsQuery.getRequisitions);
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

  isRequisitionsLoadSuccess$ = this.actions$.pipe(ofType(ProjectsActions.loadRequisitionsSuccess));
  isRequisitionsLoadFailure$ = this.actions$.pipe(ofType(ProjectsActions.loadRequisitionsFailure));
  navigateFromProductDetails$ = new BehaviorSubject<boolean>(false);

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

  setCommodityActive(commodityFilter: string, active: boolean) {
    this.store.dispatch(ProjectsActions.setCommodityActive({ commodityFilter, active }));
  }

  applyDropdownFilter(item: FacetsItem, dropdownId: string) {
    this.store.dispatch(ProjectsActions.applyDropdownFilter({ item, dropdownId }));
  }

  toggleDropdownOptions(active: boolean, dropdownId: string) {
    this.store.dispatch(ProjectsActions.toggleDropdownOptions({ active, dropdownId }));
  }

  refreshProducts() {
    this.store.dispatch(ProjectsActions.refreshProducts());
  }

  loadProducts(mode: string, searchText: string, pageSize: number, pageNumber: number, updateFacets: UpdateFacets) {
    this.store.dispatch(ProjectsActions.loadProducts({ mode, searchText, pageSize, pageNumber, updateFacets }));
  }

  getProjectById(projectId: string) {
    this.store.dispatch(ProjectsActions.loadProjectById({ projectId }));
  }

  refreshFacets() {
    this.store.dispatch(ProjectsActions.refreshFacets());
  }

  loadRequisitions(status: RequisitionStatuses, pageSize: number, pageNumber: number) {
    this.store.dispatch(ProjectsActions.loadRequisitions({ status, pageNumber, pageSize }));
  }
}
