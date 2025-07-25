import { Component, EventEmitter, Input, Output } from '@angular/core';
import {IndustryType } from '@hcworkspace/sxmobile/projects/model';

@Component({
    selector: 'mep-industry-switcher-popup-content',
    templateUrl: './industry-switcher-popup-content.component.html',
    styleUrl: './industry-switcher-popup-content.component.scss',
    standalone: false
})
export class IndustrySwitcherPopupContentComponent {
  @Input() selectedIndustry: IndustryType;
  @Output() industrySelected = new EventEmitter<IndustryType>();

  industryTypes: IndustryType[] = Object.values(IndustryType).filter(
    industry => industry !== IndustryType.M
  );

  selectIndustry(industryType: IndustryType) {
    this.selectedIndustry = industryType;
    this.industrySelected.emit(industryType);
  }
}
