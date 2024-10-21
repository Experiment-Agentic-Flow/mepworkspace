import { Component, OnInit } from '@angular/core';
import { DEFAULT_SEARCH_PLACEHOLDER, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss'],
})
export class SupportComponent {
  constructor(private router: Router) {}

  protected readonly defaultSearchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER;

  startSearchProcess(searchKey: string) {
    if (searchKey.trim()) {
      this.router.navigateByUrl(`/search?searchKey=${searchKey}&mode=${SearchViewModes.Filter}`);
    }
  }
}
