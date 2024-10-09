import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';
import { DEFAULT_RECORD_COUNT, DEFAULT_SEARCH_PLACEHOLDER } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-homepage',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent implements OnInit {
  defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;

  constructor(private searchFacade: Vendorweb3dSearchFacade, private router: Router) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();
  }

  startSearchProcess(searchQuery: string) {
    if (searchQuery.trim()) {
      this.searchFacade.loadProducts(searchQuery, 0 , DEFAULT_RECORD_COUNT);
      this.router.navigateByUrl('/search');
    }
  }
}
