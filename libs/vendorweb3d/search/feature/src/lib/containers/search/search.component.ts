import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SearchService } from '../../services/search.service';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { ProductCore, ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { GRID_COLUMN_COUNT_FOUR, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  private unsubscribe = new Subject<void>();
  toggleTreeView$: Observable<boolean>;
  gridColumnCount$: Observable<number>;

  breadCrumbs$: Observable<Breadcrumb[]>;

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

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService
  ) {}
  items: ProductCore[] = [];

  ngOnInit() {
    this.searchService.loadTreeData();
    this.searchFacade.selectSchedule$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((selectedSchedule: Schedule) => !!selectedSchedule.id)
      )
      .subscribe((selectedSchedule: Schedule) => {
        this.searchService.loadSchedule(selectedSchedule.id);
      });
    this.searchFacade.resetToggleTreeView();
    this.breadCrumbs$ = this.searchFacade.searchBreadcrumbs$;
    this.toggleTreeView$ = this.searchFacade.toggleTreeView$;

    this.toggleTreeView$.subscribe((browseCategory) => {
      const count = this.getColumnsCount(browseCategory);
      this.searchFacade.setGridColumnCount(count);
    });
    this.gridColumnCount$ = this.searchFacade.gridColumnCount$;

    this.setBreadcrumbs();

    this.searchFacade.allProducts$.pipe(takeUntil(this.unsubscribe)).subscribe((products) => {
      this.items = products.items;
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

  setBreadcrumbs() {
    this.searchFacade.setSearchBreadcrumbs([
      {
        id: 'homePage',
        name: 'Home Page',
        path: '/homepage',
      },
      {
        id: 'categories',
        name: 'Categories',
        path: '/search',
      },
    ]);
  }

  onBreadcrumbChange($event: number) {
    this.searchFacade.searchBreadcrumbsChanged($event);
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
      this.searchFacade.clearSearchResults();
      this.startFrom = 0;
      this.searchKey = searchString;

      this.loadItems();
    }
  }

  getColumnsCount(browseCategory) {
    return browseCategory ? GRID_COLUMN_COUNT_THREE : GRID_COLUMN_COUNT_FOUR;
  }
}
