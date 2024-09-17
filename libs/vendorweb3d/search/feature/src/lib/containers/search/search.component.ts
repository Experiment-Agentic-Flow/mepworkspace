import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ProductCore, ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  toggleTreeView$: Observable<boolean>;

  breadCrumbs$: Observable<Breadcrumb[]>;

  productListConfig: ProductListConfig = {
    perPage: 60,
    itemHeight: 354,
    itemWidth: 275,
    columns: 3,
    rows: 2,
    margin: 16,
  };
  startFrom = 0;
  searchKey = 'valve';
  items: ProductCore[] = [];
  private unsubscribe$ = new Subject<void>();

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnInit() {
    this.searchFacade.resetToggleTreeView();
    this.breadCrumbs$ = this.searchFacade.searchBreadcrumbs$;
    this.toggleTreeView$ = this.searchFacade.toggleTreeView$;
    this.setBreadcrumbs();
    this.loadItems();
  }

  setBreadcrumbs() {
    this.searchFacade.setSearchBreadcrumbs([
      {
        id: 'homePage',
        name: 'Home Page',
        path: '/homePage',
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
    this.searchFacade.allProducts$.pipe(takeUntil(this.unsubscribe$)).subscribe((products) => {
      this.items = products.items;
    });
    this.searchFacade.loadProducts(this.searchKey, this.startFrom, this.productListConfig.perPage);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
