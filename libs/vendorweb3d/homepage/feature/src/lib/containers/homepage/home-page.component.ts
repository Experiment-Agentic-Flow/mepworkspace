import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { DEFAULT_SEARCH_PLACEHOLDER, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import {
  selectManufacturersError,
  selectManufacturersItems,
  selectManufacturersLoading,
  Vendorweb3dManufacturersFacade,
} from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';

@Component({
  selector: 'mep-homepage',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent implements OnInit {
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  manufacturersItems$: Observable<Manufacturer[]>;
  areManufacturersLoading$: Observable<boolean>;
  manufacturersLoadingError$: Observable<any>;
  manufacturersRedirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 16;

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private router: Router,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private store: Store
  ) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();

    this.manufacturersFacade.loadManufacturersData(this.manufacturersPageNum, this.manufacturersPageSize);

    this.manufacturersItems$ = this.store.select(selectManufacturersItems);
    this.areManufacturersLoading$ = this.store.select(selectManufacturersLoading);
    this.manufacturersLoadingError$ = this.store.select(selectManufacturersError);
  }

  startSearchProcess(searchKey: string) {
    if (searchKey.trim()) {
      this.router.navigateByUrl(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
    }
  }
}
