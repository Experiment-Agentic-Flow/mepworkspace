import { Component } from '@angular/core';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Component({
  selector: 'mep-search-text-popup',
  templateUrl: './search-text-popup.component.html',
  styleUrls: ['./search-text-popup.component.scss'],
  standalone: false,
})
export class SearchTextPopupComponent {
  readonly isSearchTextVisible = this.sharedGraphicalTakeoffApi.isSearchTextVisible;

  constructor(private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi) {}

  closeSearchTextContainer() {
    if (this.isSearchTextVisible()) {
      this.sharedGraphicalTakeoffApi.toggleSearchText();
    }
  }
}
