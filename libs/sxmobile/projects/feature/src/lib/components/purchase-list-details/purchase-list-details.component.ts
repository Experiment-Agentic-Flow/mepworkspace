import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DeviceWidth, ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { debounceTime, fromEvent, Observable, Subject, takeUntil, tap } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  FacetsItem,
  FilterType,
  IndustryType,
  PresetList,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { filter } from 'rxjs/operators';
import { PopupControlService, PopupTypes } from "@hcworkspace/sxmobile/shared/feature";

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
})
export class PurchaseListDetailsComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('productsContainer', { static: true }) productsContainer: ElementRef;
  private readonly unsubscribe$ = new Subject<void>();
  private innerWidth: number;
  selectedProject: ProcurementProject;
  private selectedSortOrder: SortOrder;
  displaySearchInput: boolean = true;
  totalItems$: Observable<number>;
  toggleVisible = false;
  showSpinner: boolean = false;
  selectedList: PurchaseList | PresetList;
  industrySwitcherVisible = false;
  selectedIndustry: IndustryType;
  productsLength: number;
  totalPages: number;
  searchText = '';
  items: ProductItem[];
  paginationDetails = {
    totalPages: 0,
    totalItems: 0,
    pageNumber: 1,
    pageSize: 100,
  };
  popupVisible$: Observable<boolean>;

  get industryFirstBtn() {
    return this.selectedIndustry === IndustryType.E ? IndustryType.E : IndustryType.P;
  }

  get industrySecondBtn() {
    return this.selectedIndustry === IndustryType.P ? IndustryType.E : IndustryType.P;
  }

  get sortFirstBtn() {
    return this.selectedSortOrder === SortOrder.ASC ? SortOrder.ASC : SortOrder.DESC;
  }

  get sortSecondBtn() {
    return this.selectedSortOrder === SortOrder.DESC ? SortOrder.ASC : SortOrder.DESC;
  }

  get isPaginationVisible() {
    return this.items?.length && this.paginationDetails.totalItems > this.items?.length;
  }

  get getMaxHeight(): string {
    const offset = this.isPaginationVisible ? 330 : 285;

    return `calc(100dvh - ${offset}px)`;
  }

  constructor(private projectsFacade: SxmobileProjectsFacade,
              private popupControlService: PopupControlService) {}

  ngOnInit() {
    this.popupVisible$ = this.popupControlService.showProjectPopup;
    this.toggleVisible = this.isToggleVisible();
    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.setBreadcrumbs();
    this.setIndustry();

    this.totalItems$ = this.projectsFacade.allProductsTotalItems$;
    this.projectsFacade.getProductsItemsLength$
      .pipe(
        filter((length) => length !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((length) => {
        this.productsLength = length;
      });
    this.projectsFacade.allProductsTotalPages$
      .pipe(
        filter((totalPages) => totalPages !== undefined && totalPages !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((totalPages) => {
        this.totalPages = totalPages;
      });
    this.projectsFacade.isLoadProductsLoadStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = true;
    });
    this.projectsFacade.isLoadProductsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });

    this.projectsFacade.isLoadProductsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
    });

    this.projectsFacade.isRefreshProductsTriggered$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.productsLength = 0;
    });

    this.projectsFacade.searchText$
      .pipe(
        filter((searchText) => searchText !== undefined && searchText !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((searchText) => {
        this.searchText = searchText;
        this.loadProducts();
      });

    this.projectsFacade.selectedSortOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe((sortOrder: SortOrder) => {
      this.selectedSortOrder = sortOrder;
    });
    this.subscribeToProducts();
    this.onContainerScroll();
  }

  subscribeToProducts(): void {
    this.projectsFacade.allProducts$.pipe(takeUntil(this.unsubscribe$)).subscribe((products) => {
      if (products?.items?.length) {
        this.items = products.items;

        this.paginationDetails.pageNumber = products?.pageNumber;
        this.paginationDetails.pageSize = products?.pageSize;
        this.paginationDetails.totalPages = products?.totalPages;
        this.paginationDetails.totalItems = products?.totalItems;
      }
    });
  }

  ngAfterViewInit() {
    this.projectsFacade.navigateFromProductDetails$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((navigateFromProductDetails: boolean) => {
        if (!navigateFromProductDetails) {
          this.loadProducts();
        }
      });
  }

  setBreadcrumbs() {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;

      this.projectsFacade.setProjectBreadcrumbs([
        {
          id: 'projects',
          name: 'Projects',
          path: Urls.projects,
        },
        {
          id: 'projectName',
          name: this.selectedProject?.projectName,
          path: `${Urls.projects}/${this.selectedProject?.id}`,
        },
        {
          id: 'purchaseList',
          name: this.selectedList?.name,
          path: `${this.selectedProject?.id}/${Urls.purchaseList}/${this.selectedList?.id}`,
        },
      ]);
    });
  }

  setIndustry() {
    this.projectsFacade.selectedPresetListsIndustry$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((industry: IndustryType) => {
        this.selectedIndustry = industry;
      });

    this.projectsFacade.presetListsIndustries$.pipe(takeUntil(this.unsubscribe$)).subscribe((industries: string[]) => {
      if (industries?.length > 1) {
        this.industrySwitcherVisible = true;
      }
    });
  }

  onItemSelected($event: number) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  sortDirectionChanged($event: SortOrder) {
    this.projectsFacade.changeSelectedSortOrder($event);
    this.loadProducts();
  }

  handleIndustryChange($event: IndustryType) {
    this.projectsFacade.changeSelectedIndustry($event);
    this.loadProducts();
  }

  handleDropdownBtnClick(item: FacetsItem[], dropdownId: FilterType) {
    this.projectsFacade.applyDropdownFilter(item, dropdownId);
    this.loadProducts();
  }

  handleDropdownToggle(isActive: boolean, dropdownId: FilterType) {
    this.projectsFacade.toggleDropdownOptions(isActive, dropdownId);
  }

  loadProducts(): void {
    //reset page number always to the first page
    this.paginationDetails.pageNumber = 1;

    this.projectsFacade.loadProducts(
      SearchLoadTypes.New,
      this.searchText,
      this.paginationDetails.pageSize,
      this.paginationDetails.pageNumber
    );
  }

  isToggleVisible() {
    this.innerWidth = window.innerWidth;
    return this.innerWidth > DeviceWidth.mobileMaxWidth;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  clearAllFilters() {
    this.projectsFacade.clearAllFilters();
    this.loadProducts();
  }

  onPageChange(event: CustomEvent) {
    this.paginationDetails.pageNumber = event.detail;

    this.projectsFacade.loadProducts(
      SearchLoadTypes.Next,
      this.searchText,
      this.paginationDetails.pageSize,
      this.paginationDetails.pageNumber
    );
  }

  onContainerScroll(): void {
    fromEvent(this.productsContainer.nativeElement, 'scroll')
      .pipe(
        debounceTime(20),
        tap((event: Event) => {
          const scrollTop = (event.target as HTMLElement).scrollTop;
          this.displaySearchInput = scrollTop === 0;
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe();
  }

  openPopup(): void {
    this.popupControlService.switchPopup(true, PopupTypes.Default);
  }
}
