import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ProcurementProject, ProductItem } from '@hcworkspace/sxmobile/shared/model';
import { SearchLoadTypes } from '@hcworkspace/sxmobile/projects/model';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'mep-quick-search-popup',
  templateUrl: './quick-search-popup.component.html',
  styleUrl: './quick-search-popup.component.scss',
})
export class QuickSearchPopupComponent implements OnInit, OnDestroy {
  @Input() searchString: string;
  @Output() closePopupHandler: EventEmitter<boolean> = new EventEmitter();
  resetSearchField: boolean;

  showSpinner: boolean = false;
  // should be updated, once US with quick list selection will be done, list name should be applied dynamically
  quickListText: string = 'List: Quickbuy';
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
  extendFooter: boolean = false;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private popupControlService: PopupControlService,
    private projectsFacade: SxmobileProjectsFacade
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

  handleQuickListSelection(): void {
    //TODO: remove this after list selection will be done
    // this.projectsFacade.setSelectedList();
  }

  productsSearchHandler(): void {
    //TODO: remove this after list selection will be done
    this.projectsFacade.allPurchaseListItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((lists) => {
      this.projectsFacade.setSelectedList(lists[0]);
    });

    this.productPopupVisible$ = this.popupControlService.showProductPopup;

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
    //TODO: pagination will be done in scope of the list selection ticket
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();

    this.projectsFacade.refreshProducts();
  }

  protected readonly PopupTypes = PopupTypes;
}
