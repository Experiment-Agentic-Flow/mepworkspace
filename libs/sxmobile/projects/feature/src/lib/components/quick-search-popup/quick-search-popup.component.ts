import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { combineLatest, Observable, Subject, takeUntil } from 'rxjs';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { PresetList, PurchaseList, SearchLoadTypes } from '@hcworkspace/sxmobile/projects/model';
import { filter } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-quick-search-popup',
  templateUrl: './quick-search-popup.component.html',
  styleUrl: './quick-search-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class QuickSearchPopupComponent implements OnInit, OnDestroy {
  @Input() searchString: string;
  @Output() closePopupHandler: EventEmitter<boolean> = new EventEmitter();
  resetSearchField: boolean;

  showSpinner: boolean = false;
  selectedPurchaseList: PurchaseList | PresetList;
  productsLength: number = 0;
  selectedProject: ProcurementProject;
  items: ProductItem[];
  paginationDetails = {
    totalPages: 0,
    totalItems: 0,
    pageNumber: 1,
    pageSize: 25,
  };
  searchInProgress: boolean = true;
  selectedProduct: ProductItem;
  productPopupVisible$: Observable<boolean>;
  purchaseListPopupVisible$: Observable<boolean>;
  extendFooter: boolean = false;
  purchaseLists: PurchaseList[] | PresetList[];
  purchaseListsPopupTitle: string = 'Select List';
  saveBtn: string = 'Save';
  cancelBtn: string = 'Cancel';
  temporaryPurchaseList: PurchaseList | PresetList = null;
  private readonly unsubscribe$ = new Subject<void>();

  get isPaginationVisible() {
    return this.items?.length && this.paginationDetails.totalItems > this.items?.length;
  }

  constructor(
    private readonly popupControlService: PopupControlService,
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.productsSearchHandler();
  }
  onCancelClick(): void {
    this.popupControlService.switchPopup(false, PopupTypes.QuickSearch);
    this.searchString = null;

    this.projectsFacade.refreshProducts();
    this.projectsFacade.clearAllFilters();
    this.closePopupHandler.emit(true);
    this.resetSearchField = true;
  }

  productsSearchHandler(): void {
    combineLatest([this.projectsFacade.allPurchaseListItems$, this.projectsFacade.allPresetListItems$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([purchaseLists, presetListItems]) => {
        // Combine the purchase and preset list
        this.purchaseLists = [...purchaseLists, ...presetListItems];

        this.selectedPurchaseList = this.purchaseLists[0];

        //this is used for the purchase lists popup, default is set to first item in the list
        this.temporaryPurchaseList = this.purchaseLists[0];
        this.projectsFacade.setSelectedList(this.selectedPurchaseList);
      });

    this.productPopupVisible$ = this.popupControlService.showProductPopup;
    this.purchaseListPopupVisible$ = this.popupControlService.showPurchaseListPopup;

    this.projectsFacade.selectedProduct$.subscribe((product) => {
      this.selectedProduct = product;
    });

    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;
    });

    this.projectsFacade.isLoadProductsLoadStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = true;
      this.searchInProgress = true;
    });

    this.projectsFacade.isLoadProductsSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.searchInProgress = false;
    });

    this.projectsFacade.isLoadProductsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.searchInProgress = false;
    });

    this.projectsFacade.isRefreshProductsTriggered$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showSpinner = false;
      this.searchInProgress = false;
      this.productsLength = 0;
    });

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

    this.projectsFacade.getProductsItemsLength$
      .pipe(
        filter((length) => length !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((length) => {
        this.productsLength = length;
      });

    this.loadProducts();
  }

  onSearchChange(searchString: string): void {
    this.searchString = searchString;
    this.searchInProgress = true;

    this.loadProducts();
  }

  loadProducts(): void {
    this.paginationDetails.pageNumber = 1;

    this.projectsFacade.loadProducts(
      SearchLoadTypes.New,
      this.searchString,
      this.paginationDetails.pageSize,
      this.paginationDetails.pageNumber
    );
  }

  onExtendFooter(value: boolean): void {
    this.extendFooter = value;
  }

  onPageChange(event: CustomEvent) {
    this.paginationDetails.pageNumber = event.detail;

    this.projectsFacade.loadProducts(
      SearchLoadTypes.Next,
      this.searchString,
      this.paginationDetails.pageSize,
      this.paginationDetails.pageNumber
    );
  }

  handlePurchaseListsBtnClick(isDisabled: boolean) {
    if (!isDisabled) {
      this.popupControlService.switchPopup(true, PopupTypes.PurchaseList);
    }
  }

  onSavePurchaseList() {
    this.selectedPurchaseList = this.temporaryPurchaseList;
    this.projectsFacade.setSelectedList(this.selectedPurchaseList);
    this.popupControlService.switchPopup(false, PopupTypes.PurchaseList);

    this.loadProducts();
  }

  onCancelPurchasePopup() {
    this.popupControlService.switchPopup(false, PopupTypes.PurchaseList);
  }

  // we need to keep track of the selected list from the popup in case the user clicks on Save to know what purchase list was selected
  onListSelected(event: CustomEvent) {
    this.temporaryPurchaseList = event as any as PurchaseList | PresetList;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    this.projectsFacade.refreshProducts();
  }

  redirectToAddCustomItem() {
    this.router.navigate([`quick-list/${this.selectedProject.id}`]);
    this.popupControlService.switchPopup(false, PopupTypes.QuickSearch);
  }

  protected readonly PopupTypes = PopupTypes;
}
