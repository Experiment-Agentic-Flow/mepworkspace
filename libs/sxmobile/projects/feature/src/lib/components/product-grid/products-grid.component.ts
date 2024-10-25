import { Component, Input } from '@angular/core';
import {
  ProductItem,
  ProductTilePosition,
  ProductTileType,
  VirtualProduct
} from "@hcworkspace/sxmobile/projects/model";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { filter, withLatestFrom } from "rxjs/operators";
import { Subject, takeUntil } from "rxjs";
import { ProductListScrollService } from "../../services/product-list-scroll.service";

@Component({
  selector: 'mep-products-grid',
  templateUrl: './products-grid.component.html',
  styleUrl: './products-grid.component.scss',
})
export class ProductsGridComponent {
  @Input() perPage: number;
  @Input() itemHeight: number;
  @Input() itemWidth: number;
  @Input() columns: number;
  @Input() rows: number;
  @Input() margin: number;
  @Input() cardView: boolean;
  @Input() cardImageWrapperHeight: number;
  @Input() mobileView: boolean;

  items: ProductItem[] = [];
  virtualItems: VirtualProduct[] = [];
  isLoading = false;

  startFrom = 0;
  containerHeight = 0;
  containerWidth = 0;
  totalHeight = 0;
  startIndex = 0;
  endIndex = 0;

  currentPage = 1;
  totalPages = 0;
  firstLoadCompleted = false;
  private searchQuery: string = '';
  private readonly unsubscribe$ = new Subject<void>();

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductTilePosition = ProductTilePosition;
  constructor(
    private productListScrollService: ProductListScrollService,
    private projectsFacade: SxmobileProjectsFacade
  ) {}

  setEndIndex() {
    this.endIndex = this.rows * this.columns;
  }

  onScroll(event: Event) {
    if (!this.isLoading) {
      const viewport = event.target as HTMLElement;
      const scrollTop = viewport.scrollTop;
      const rangeStart = scrollTop;
      const rangeEnd = scrollTop + this.containerHeight;

      this.startIndex = this.productListScrollService.getStartIndex(rangeStart);
      this.endIndex = this.productListScrollService.getEndIndex(rangeEnd);

      if (this.endIndex - this.columns < this.items.length) {
        this.setVirtualItems(this.startIndex, this.endIndex);
      }
    }
  }

  setVirtualItems(startIndex: number, endIndex: number) {
    this.virtualItems = [];
    for (let index = startIndex; index < endIndex; index++) {
      const row = this.productListScrollService.getRow(index);
      const col = this.productListScrollService.getCol(index);
      const offsetTop = this.productListScrollService.getOffsetTop(row);
      const offsetLeft = this.productListScrollService.getOffsetLeft(col);

      const data = this.items[index];
      if (data) {
        this.virtualItems.push({
          offsetTop,
          offsetLeft,
          data,
        });
      }
      this.loadNext(index);
    }
  }

  loadNext(index: number) {
    if (this.currentPage + 1 > this.totalPages) return;
    if (index + 1 === this.startFrom + this.perPage) {
      this.isLoading = true;
      this.currentPage++;
      this.loadItems(this.searchQuery, this.currentPage, this.perPage);
      this.startFrom += this.perPage;
    } else {
      this.isLoading = false;
    }
  }

  loadItems(searchQuery: string, startIndex: number, perPage: number) {
    this.projectsFacade.loadListProducts(searchQuery, startIndex, perPage);
  }

  subscribeOnProducts() {
    this.projectsFacade.allListProductsTotalPages$
      .pipe(
        filter((totalPages) => totalPages !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((totalPages) => (this.totalPages = totalPages));
    this.projectsFacade.allListProductsItems$
      .pipe(
        filter((listProducts) => listProducts !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((listProducts: ProductItem[]) => {
        if (!this.firstLoadCompleted && listProducts?.length) {
          this.firstLoadCompleted = true;
          this.projectsFacade.setupProductsFacets();
        }
        if (!listProducts?.length) {
          this.totalHeight = 0;
          this.containerWidth = 0;
          this.containerHeight = 0;
          return;
        }
        this.items.push(...listProducts);
        this.init();
      });
  }

  subscribeOnSearch() {
    this.projectsFacade.startProductsLoad$
      .pipe(
        filter(startProductsLoad => startProductsLoad),
        withLatestFrom(this.projectsFacade.searchQuery$.pipe(filter(searchQuery => searchQuery !== undefined && searchQuery !== null))),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([, searchQuery]) => {
        this.searchQuery = searchQuery;
        this.items = [];
        this.virtualItems = [];
        this.loadItems(this.searchQuery, this.currentPage, this.perPage);
      });
  }

  init() {
    this.isLoading = false;
    this.productListScrollService.init(
      this.itemHeight + this.margin,
      this.itemWidth,
      this.columns,
      this.rows,
      this.margin,
      this.items.length
    );
    this.buildContainer();
  }

  buildContainer() {
    this.totalHeight += this.productListScrollService.getTotalHeight();
    this.containerWidth = this.productListScrollService.getContainerWidth();
    this.containerHeight = this.productListScrollService.getContainerHeight();
    const requiredHeight = this.productListScrollService.getRequiredHeight();
    if (this.containerHeight > requiredHeight) {
      this.containerHeight = requiredHeight;
    }
    this.setVirtualItems(this.startIndex, this.endIndex);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
