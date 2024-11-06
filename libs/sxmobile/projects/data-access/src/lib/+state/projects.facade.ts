import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import { Actions, ofType } from '@ngrx/effects';
import { projectsQuery } from './projects.selectors';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectsActions from './projects.actions';
import {
  CreateRequisitionRequest,
  FacetsItem,
  IndustryType,
  PresetList,
  ProcurementProject,
  ProductItem,
  PurchaseList,
  RequisitionStatuses,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { Subject } from 'rxjs';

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
  getQuickLists$ = this.store.select(projectsQuery.getQuickLists);
  getQuickListItemCount$ = this.store.select(projectsQuery.getQuickListItemCount);
  getActiveMainRoute$ = this.store.select(projectsQuery.getActiveMainRoute);
  getActiveQuickList$ = this.store.select(projectsQuery.getActiveQuickList);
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
  isSetupFacetsDynamicallyTriggered$ = this.actions$.pipe(ofType(ProjectsActions.setupFacetsDynamically));
  isLoadProductsLoadStarted$ = this.actions$.pipe(ofType(ProjectsActions.loadProducts));
  isRefreshProductsTriggered$ = this.actions$.pipe(ofType(ProjectsActions.refreshProducts));
  isSubmitRequisitionSuccess$ = this.actions$.pipe(ofType(ProjectsActions.submitQuickListSuccess));
  isSubmitRequisitionFailure$ = this.actions$.pipe(ofType(ProjectsActions.submitQuickListFailure));

  isRequisitionsLoadSuccess$ = this.actions$.pipe(ofType(ProjectsActions.loadRequisitionsSuccess));
  isRequisitionsLoadFailure$ = this.actions$.pipe(ofType(ProjectsActions.loadRequisitionsFailure));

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

  setActiveQuickList(activeQuickList: string): void {
    this.store.dispatch(ProjectsActions.setActiveQuickList({ activeQuickList }));
  }

  resetActiveQuickList(): void {
    this.store.dispatch(ProjectsActions.resetActiveQuickList());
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

  addToQuickList(projectId: string, productItem: ProductItem) {
    this.store.dispatch(ProjectsActions.addToQuickList({ projectId, productItem }));
  }

  removeFromQuickList(projectId: string, productId: string) {
    this.store.dispatch(ProjectsActions.removeFromQuickList({ projectId, productId }));
  }

  changeProductQuantity(projectId: string, productId: string, quantity: number) {
    this.store.dispatch(ProjectsActions.changeProductQuantity({ projectId, productId, quantity }));
  }

  addQuickListItemComment(projectId: string, productItem: ProductItem, comment: string) {
    this.store.dispatch(ProjectsActions.addQuickListItemComment({ projectId, productItem, comment }));
  }

  updateQuickListComment(projectId: string, comment: string) {
    this.store.dispatch(ProjectsActions.updateQuickListComment({ projectId, comment }));
  }

  updateQuickListDate(projectId: string, date: number) {
    this.store.dispatch(ProjectsActions.updateQuickListDate({ projectId, date }));
  }

  updateQuickListDeliveryAddress(projectId: string, address: string) {
    this.store.dispatch(ProjectsActions.updateQuickListDeliveryAddress({ projectId, address }));
  }

  submitQuickList(requisitionPayload: CreateRequisitionRequest) {
    this.store.dispatch(ProjectsActions.submitQuickList({ requisitionPayload }));
  }

  refreshProducts() {
    this.store.dispatch(ProjectsActions.refreshProducts());
  }

  loadProducts(mode: string, searchText: string, pageSize: number, pageNumber: number, triggeredBySearch: boolean = false) {
    this.store.dispatch(ProjectsActions.loadProducts({ mode, searchText, pageSize, pageNumber, triggeredBySearch }));
  }

  updateCustomQuickListItemName(projectId: string, productItem: ProductItem, name: string) {
    this.store.dispatch(ProjectsActions.updateCustomQuickListItemName({ projectId, productItem, name }));
  }

  updateRequisitionName(projectId: string, name: string) {
    this.store.dispatch(ProjectsActions.updateRequisitionName({ projectId, name }));
  }

  getProjectById(projectId: string) {
    this.store.dispatch(ProjectsActions.loadProjectById({ projectId }));
  }

  setupProductsFacets() {
    this.store.dispatch(ProjectsActions.setupProductsFacets());
  }

  refreshFacets() {
    this.store.dispatch(ProjectsActions.refreshFacets());
  }

  loadRequisitions(status: RequisitionStatuses, pageSize: number, pageNumber: number) {
    this.store.dispatch(ProjectsActions.loadRequisitions({ status, pageNumber, pageSize }));
  }
}
