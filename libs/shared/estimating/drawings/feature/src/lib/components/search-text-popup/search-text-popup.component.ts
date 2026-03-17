import { Component } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Component({
  selector: 'mep-search-text-popup',
  templateUrl: './search-text-popup.component.html',
  styleUrls: ['./search-text-popup.component.scss'],
  standalone: false,
})
export class SearchTextPopupComponent {
  readonly isSearchTextVisible = this.sharedGraphicalTakeoffFacade.isSearchTextVisible;

  constructor(private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade) {}

  closeSearchTextContainer() {
    if (this.isSearchTextVisible()) {
      this.sharedGraphicalTakeoffFacade.toggleSearchText();
    }
  }
}
