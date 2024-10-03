import { Component, EventEmitter, Output } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-route-folder-popup-footer',
  templateUrl: './route-folder-popup-footer.component.html',
  styleUrl: './route-folder-popup-footer.component.scss',
})
export class RouteFolderPopupFooterComponent {
  @Output() closePopup = new EventEmitter<void>();

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  onValueChanged(event: ValueChangedEvent) {
    if (event.value) {
      this.searchFacade.setHideRouteFolderPopup(true);
    }
  }

  close() {
    this.closePopup.emit();
  }
}
