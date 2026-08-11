import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { fromEvent, Observable, Subject, takeUntil, tap } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import {
  IndustryType,
  PresetList,
  PurchaseList,
  SearchLoadTypes,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { filter } from 'rxjs/operators';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { ButtonComponent } from '../../../../../../shared/feature/src/lib/components/button/button.component';
import { FiltersPopupContentComponent } from '../filters-popup/filters-popup-content/filters-popup-content.component';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-purchase-list-details',
  templateUrl: './purchase-list-details.component.html',
  styleUrl: './purchase-list-details.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PurchaseListDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('productsContainer', { static: true }) productsContainer: ElementRef;
  @ViewChild('filtersBtn', { static: true }) filtersBtn: ButtonComponent;
  @ViewChild(FiltersPopupContentComponent) filters: FiltersPopupContentComponent;
  private readonly unsubscribe$ = new Subject<void>();
  selectedProject: ProcurementProject;
  private selectedSortOrder: SortOrder;
  displaySearchInput: boolean = true;
  totalItems$: Observable<number>;
  totalFilters: number;
  showSpinner: boolean = false;
  selectedList: PurchaseList | PresetList;
  industrySwitcherVisible = false;
  userHasSelected: boolean = false;
  isPopupVisible: boolean = false;
  selectedIndustry: IndustryType = null;
  currentIndustry: IndustryType = null;
  selectedProduct: ProductItem;
  productsLength: number;
  totalPages: number;
  searchText = '';
  extendFooter: boolean = false;
  items: ProductItem[];
  paginationDetails = {
    totalPages: 0,
    totalItems: 0,
    pageNumber: 1,
    pageSize: 25,
  };
  showResultsBtn: string = 'Show results';
  cancelBtn: string = 'Cancel';
  protected readonly PopupTypes = PopupTypes;
  infoPopupVisible$: Observable<boolean>;
  filtersPopupVisible$: Observable<boolean>;
  productPopupVisible$: Observable<boolean>;
  industryPopupVisible$: Observable<boolean>;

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
    const offset = this.displaySearchInput ? 280 : 175;

    return `calc(100dvh - ${offset}px)`;
  }

  get isClearFiltersButtonEnabled() {
    return !!this.filters?.filterConfig?.some((config) => config.items.some((item) => item.active));
  }

  get filtersButtonText() {
    return this.totalFilters ? `${PopupTypes.Filters} (${this.totalFilters})` : PopupTypes.Filters;
  }

  constructor(
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly popupControlService: PopupControlService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.infoPopupVisible$ = this.popupControlService.showInfoPopup;
    this.filtersPopupVisible$ = this.popupControlService.showFiltersPopup;
    this.productPopupVisible$ = this.popupControlService.showProductPopup;
    this.industryPopupVisible$ = this.popupControlService.showIndustrySwitcherPopup;
    this.popupControlService.showFiltersPopup.pipe(takeUntil(this.unsubscribe$)).subscribe((active: boolean) => {
      if (!active && this.filtersBtn.active) {
        this.filtersBtn.changeActive();
      }
    });
    this.projectsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;
    });
    this.setIndustry();

    this.totalItems$ = this.projectsFacade.allProductsTotalItems$;
    this.projectsFacade.getActiveFiltersCount$
      .pipe(
        filter((totalFilters) => totalFilters !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((totalFilters) => {
        this.totalFilters = totalFilters;
      });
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

    this.projectsFacade.selectedProduct$.subscribe((product) => {
      this.selectedProduct = product;
    });

    this.projectsFacade.isRefreshProductsTriggered$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.productsLength = 0;
    });

    this.projectsFacade.selectedSortOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe((sortOrder: SortOrder) => {
      this.selectedSortOrder = sortOrder;
    });

    this.projectsFacade.searchText$.subscribe((searchText) => {
      this.searchText = searchText || '';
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
      } else {
        this.items = [];
      }
    });
  }

  ngAfterViewInit() {
    this.projectsFacade.navigateFromProductDetails$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((navigateFromProductDetails: boolean) => {
        if (!navigateFromProductDetails) {
          this.loadProducts();
          this.cdr.detectChanges();
        }
      });
  }

  setIndustry() {
    this.projectsFacade.selectedPresetListsIndustry$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((industry: IndustryType) => {
        this.selectedIndustry = industry;
        // Ensure currentIndustry defaults to selectedIndustry when first entering the page and clicking "Show Results" without changing the selection.
        if (this.currentIndustry === null) {
          this.currentIndustry = industry;
        }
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

  onIndustrySelected(selectedIndustry: IndustryType) {
    if (selectedIndustry !== this.currentIndustry) {
      this.currentIndustry = selectedIndustry;
    }
  }

  handleIndustryChange() {
    this.projectsFacade.changeSelectedIndustry(this.currentIndustry);
    this.loadProducts();
    this.onCancelIndustrySwitcherPopup();
    this.userHasSelected = true;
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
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
        tap((event: Event) => {
          const scrollTop = (event.target as HTMLElement).scrollTop;
          this.displaySearchInput = scrollTop === 0;
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe();
  }

  openInfoPopup(): void {
    this.popupControlService.switchPopup(true, PopupTypes.Info);
  }

  openSwitcherPopup(): void {
    this.popupControlService.switchPopup(true, PopupTypes.IndustrySwitcher);
    this.isPopupVisible = true;
  }

  onCancelIndustrySwitcherPopup() {
    this.popupControlService.switchPopup(false, PopupTypes.IndustrySwitcher);
    this.isPopupVisible = false;
  }

  onExtendFooter(value: boolean): void {
    this.extendFooter = value;
  }

  onSearchChange(searchText: string) {
    this.showSpinner = true;
    this.projectsFacade.setSearchText(searchText);
    this.loadProducts();
  }

  getIconClasses(): { mainIconClass: string; chevronIconClass: string } {
    let mainIconClass: string;
    let chevronIconClass: string;

    // Determine main icon class based on selected industry and user interaction
    if (!this.userHasSelected) {
      if (this.selectedIndustry === IndustryType.E) {
        mainIconClass = 'icon-electrical-black';
      } else if (this.selectedIndustry === IndustryType.P) {
        mainIconClass = 'icon-plumbing-black';
      }
    } else if (this.selectedIndustry === IndustryType.E) {
      mainIconClass = 'icon-electrical-white';
    } else if (this.selectedIndustry === IndustryType.P) {
      mainIconClass = 'icon-plumbing-white';
    }

    // Determine chevron icon class based on popup visibility and user selection
    if (this.isPopupVisible) {
      chevronIconClass = this.userHasSelected
        ? 'icon icon-chevron-up-white icon-smallest d-inline-flex'
        : 'icon icon-chevron-up-black icon-smallest d-inline-flex';
    } else {
      chevronIconClass = this.userHasSelected
        ? 'icon icon-chevron-down-white icon-smallest d-inline-flex'
        : 'icon icon-chevron-down-black icon-smallest d-inline-flex';
    }

    return { mainIconClass, chevronIconClass };
  }

  handleFiltersBtnClick() {
    if (this.productsLength || this.totalFilters) {
      this.popupControlService.switchPopup(true, PopupTypes.Filters);
    }
  }

  redirectToAddCustomItem() {
    this.router.navigate([`quick-list/${this.selectedProject.id}`]);
  }
}
