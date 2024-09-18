import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-homepage',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent implements OnInit {
  constructor(private searchFacade: Vendorweb3dSearchFacade, private router: Router) {}

  ngOnInit() {
    this.searchFacade.clearSearchResults();
  }

  startSearchProcess(searchQuery: string) {
    if (searchQuery.trim()) {
      this.searchFacade.loadProducts(searchQuery, 0 , 60); // TODO: use config for these params
      this.router.navigateByUrl('/search');
    }
  }
}
