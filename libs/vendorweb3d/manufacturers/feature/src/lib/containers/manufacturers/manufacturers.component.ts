import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import {
  selectManufacturersError,
  selectManufacturersItems,
  selectManufacturersLoading,
  Vendorweb3dManufacturersFacade,
} from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Router } from '@angular/router';
import { DEFAULT_RECORD_COUNT, DEFAULT_SEARCH_PLACEHOLDER } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';

@Component({
  selector: 'mep-manufacturers',
  templateUrl: './manufacturers.component.html',
  styleUrls: ['./manufacturers.component.scss'],
})
export class ManufacturersComponent implements OnInit {
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;
  manufacturersItems$: Observable<Manufacturer[]>;
  areManufacturersLoading$: Observable<boolean>;
  manufacturersLoadingError$: Observable<any>;
  redirectLink = '/search';
  manufacturersPageNum = 1;
  manufacturersPageSize = 100;

  constructor(
    private router: Router,
    private searchFacade: Vendorweb3dSearchFacade,
    private manufacturersFacade: Vendorweb3dManufacturersFacade,
    private store: Store
  ) {}

  ngOnInit() {
    this.manufacturersFacade.loadManufacturersData(this.manufacturersPageNum, this.manufacturersPageSize);

    this.manufacturersItems$ = this.store.select(selectManufacturersItems);
    this.areManufacturersLoading$ = this.store.select(selectManufacturersLoading);
    this.manufacturersLoadingError$ = this.store.select(selectManufacturersError);
  }

  startSearchProcess(searchQuery: string) {
    if (searchQuery.trim()) {
      this.searchFacade.loadProducts(SearchLoadTypes.New, searchQuery, 1, DEFAULT_RECORD_COUNT);

      this.router.navigateByUrl('/search');
    }
  }
}
