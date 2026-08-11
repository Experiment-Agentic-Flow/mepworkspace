import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-industry-switcher-popup-footer',
  templateUrl: './industry-switcher-popup-footer.component.html',
  styleUrl: './industry-switcher-popup-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class IndustrySwitcherPopupFooterComponent {
  @Output() resultsShown = new EventEmitter<void>();
  @Output() closePopUp = new EventEmitter<void>();
  totalItems$: Observable<number>;

  constructor(private readonly projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    this.totalItems$ = this.projectsFacade.allProductsTotalItems$;
  }

  showResultsBtnClick() {
    this.resultsShown.emit();
  }

  cancelBtnClick() {
    this.closePopUp.emit();
  }
}
