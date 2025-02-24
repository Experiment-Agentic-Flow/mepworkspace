import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Observable } from 'rxjs';
import { SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

@Component({
  selector: 'mep-subgroupfooter',
  templateUrl: './subgroupfooter.component.html',
  styleUrls: ['./subgroupfooter.component.scss'],
  standalone: false
})

export class SubgroupfooterComponent implements OnInit {

  @Input() subContractorGroup: SubContractorGroup;
  @Input() currencySymbol$: Observable<string>;
  @Output() dataChanged: EventEmitter<SubContractorGroup> = new EventEmitter();

  featureFlagData$ = this.stateService.featureFlagData$;
  constructor(private stateService: CloseoutStateService) { }

  ngOnInit() { }

  onDataChange(e) {
    this.dataChanged.emit(this.subContractorGroup);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
