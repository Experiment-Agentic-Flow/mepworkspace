import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

@Component({
  selector: 'mep-filters-popup-footer',
  templateUrl: './filters-popup-footer.component.html',
  styleUrl: './filters-popup-footer.component.scss',
})
export class FiltersPopupFooterComponent {
  @Output() loadProducts = new EventEmitter<boolean>();
  @Input() isClearFiltersButtonEnabled: boolean;

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private popupControlService: PopupControlService
  ) {}

  showResults() {
    this.popupControlService.switchPopup(false, PopupTypes.Filters);
  }

  clearAllFilters() {
    this.projectsFacade.clearAllFilters();
    this.loadProducts.emit(true);
  }
}
