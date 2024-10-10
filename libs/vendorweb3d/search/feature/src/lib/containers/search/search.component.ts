import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, Observable, Subject, takeUntil } from 'rxjs';
import { SearchService } from '../../services/search.service';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { MOCK_PRODUCT, MOCK_PRODUCTS, ProductCore, ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';
import {
  FILTER_INITIAL_STATE,
  FiltersState,
  GRID_COLUMN_COUNT_FOUR,
  GRID_COLUMN_COUNT_THREE,
} from '@hcworkspace/vendorweb3d/search/model';
import { ActivatedRoute } from '@angular/router';
import { DEFAULT_SEARCH_PLACEHOLDER } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  private unsubscribe = new Subject<void>();
  toggleTreeView$: Observable<boolean>;
  gridColumnCount$: Observable<number>;

  productListConfig: ProductListConfig = {
    perPage: 60,
    itemHeight: 164,
    itemWidth: 276,
    rows: 3,
    margin: 16,
  };
  startFrom = 0;
  searchKey = '';
  areProductsLoading = true;
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService,
    private route: ActivatedRoute
  ) {}
  items: ProductCore[] = [];

  ngOnInit() {
    this.searchService.loadTreeData();
    this.setDefaultFilters();
    this.searchFacade.selectSchedule$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((selectedSchedule: Schedule) => !!selectedSchedule.schedulePath)
      )
      .subscribe((selectedSchedule: Schedule) => {
        this.searchService.loadSchedule(selectedSchedule.schedulePath);
      });
    this.searchFacade.resetToggleTreeView();
    this.toggleTreeView$ = this.searchFacade.toggleTreeView$;
    this.route.queryParams.subscribe((params) => {
      const toggleTreeView = params['showCategories'] || false;
      this.searchFacade.toggleTreeView(toggleTreeView);
    });

    this.toggleTreeView$.subscribe((browseCategory) => {
      const count = this.getColumnsCount(browseCategory);
      this.searchFacade.setGridColumnCount(count);
    });

    this.gridColumnCount$ = this.searchFacade.gridColumnCount$;

    this.searchFacade.allProducts$.pipe(takeUntil(this.unsubscribe)).subscribe((products) => {
      this.items = products.items;

      //TODO: temporary solution; Remove it in the future when search endpoint works;
      if (!this.items.length) {
        this.items = [MOCK_PRODUCT];
      }

      this.startFrom = products.startIndex || 0;
      this.searchKey = products.searchWords || this.searchKey;
      this.areProductsLoading = products.loading;

      //TODO: temporary solution; Remove it in the future when all necessary functionality is implemented;
      if (!this.searchKey && !this.areProductsLoading) {
        this.searchKey = 'valve';
        this.loadItems();
      }
    });
  }

  onLoadNextProducts() {
    this.startFrom += this.productListConfig.perPage;
    this.searchFacade.loadProducts(this.searchKey, this.startFrom, this.productListConfig.perPage);
  }

  loadItems() {
    this.areProductsLoading = true;

    this.searchFacade.loadProducts(this.searchKey, this.startFrom, this.productListConfig.perPage);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  startSearchProcess(searchQuery: string) {
    const searchString = searchQuery.trim();

    if (searchString) {
      this.searchFacade.toggleTreeView(false);
      this.searchFacade.clearSearchResults();
      this.startFrom = 0;
      this.searchKey = searchString;

      this.loadItems();
    }
  }

  getColumnsCount(browseCategory) {
    return browseCategory ? GRID_COLUMN_COUNT_THREE : GRID_COLUMN_COUNT_FOUR;
  }

  setDefaultFilters() {
    const filtersModified: FiltersState = {
      ...FILTER_INITIAL_STATE,
    };
    this.searchFacade.setFiltersState(filtersModified);
  }
}
