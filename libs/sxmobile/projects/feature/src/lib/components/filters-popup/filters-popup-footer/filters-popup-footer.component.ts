import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-filters-popup-footer',
  templateUrl: './filters-popup-footer.component.html',
  styleUrl: './filters-popup-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FiltersPopupFooterComponent implements OnInit {
  @Output() loadProducts = new EventEmitter<boolean>();
  @Input() isClearFiltersButtonEnabled: boolean;
  totalItems$: Observable<number>;

  constructor(
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly popupControlService: PopupControlService
  ) {}

  ngOnInit() {
    this.totalItems$ = this.projectsFacade.allProductsTotalItems$;
  }

  showResults() {
    this.popupControlService.switchPopup(false, PopupTypes.Filters);
  }

  clearAllFilters() {
    this.projectsFacade.clearAllFilters();
    this.loadProducts.emit(true);
  }
}
