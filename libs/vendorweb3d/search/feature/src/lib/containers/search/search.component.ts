import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  breadCrumbs$: Observable<Breadcrumb[]>;
  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnInit() {
    this.breadCrumbs$ = this.searchFacade.searchBreadcrumbs$;

    this.setBreadcrumbs();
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
}
