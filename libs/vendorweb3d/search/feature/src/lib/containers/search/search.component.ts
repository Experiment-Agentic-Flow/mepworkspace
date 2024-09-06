import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { Observable, Subject } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  private readonly unsubscribe = new Subject<void>();
  toggleTreeView$: Observable<boolean>;

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnInit(): void {
    this.toggleTreeView$ = this.searchFacade.toggleTreeView$;
  }
}
