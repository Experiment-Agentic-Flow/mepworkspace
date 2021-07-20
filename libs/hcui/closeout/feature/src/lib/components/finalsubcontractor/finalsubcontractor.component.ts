import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { SubContractorsPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

@Component({
  selector: 'mep-finalsubcontractor',
  templateUrl: './finalsubcontractor.component.html',
  styleUrls: ['./finalsubcontractor.component.scss', '../finalmaster/finalmaster.component.scss'],
})
export class FinalsubcontractorComponent implements OnInit {
  @Input() subContractorsPricingModel: SubContractorsPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;
  @Output() subContractorsChanged: EventEmitter<SubContractorsPricingModel> = new EventEmitter();

  isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;

  constructor(private closeoutFacade: CloseoutFacade, private stateService: CloseoutStateService) {}

  ngOnInit() {}

  onDataChange(e) {
    this.subContractorsChanged.emit(this.subContractorsPricingModel);
  }

  onViewSubcontractor() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'subContractors', subSection: null });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
