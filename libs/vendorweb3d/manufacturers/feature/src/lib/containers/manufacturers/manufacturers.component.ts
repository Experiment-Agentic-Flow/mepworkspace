import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { manufacturersMockData } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { Router } from '@angular/router';
import { DEFAULT_RECORD_COUNT, DEFAULT_SEARCH_PLACEHOLDER } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturers',
  templateUrl: './manufacturers.component.html',
  styleUrls: ['./manufacturers.component.scss'],
})

export class ManufacturersComponent implements OnInit {
  manufacturers = [];
  showSpinner = false;
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;

  constructor(
    private router: Router,
    private searchFacade: Vendorweb3dSearchFacade,
  ) {}

  ngOnInit() {
    this.showSpinner = true;

    /* istanbul ignore next */
    setTimeout(() => {
      this.manufacturers = manufacturersMockData;
      this.showSpinner = false;
    }, 3000)
  }

  startSearchProcess(searchQuery: string) {
    if (searchQuery.trim()) {
      this.searchFacade.loadProducts(searchQuery, 0 , DEFAULT_RECORD_COUNT);
      this.router.navigateByUrl('/search');
    }
  }
}
