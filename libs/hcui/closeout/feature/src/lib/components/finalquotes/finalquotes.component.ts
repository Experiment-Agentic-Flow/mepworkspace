import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade, QuotesPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finalquotes',
  templateUrl: './finalquotes.component.html',
  styleUrls: ['./finalquotes.component.scss', '../finalmaster/finalmaster.component.scss'],
  standalone: false
})
export class FinalquotesComponent implements OnInit {
  @Input() quotesPricingModel: QuotesPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;
  @Output() quotesPricingChanged: EventEmitter<QuotesPricingModel> = new EventEmitter();

  constructor(private closeoutFacade: CloseoutFacade) {}

  ngOnInit() {}
  
  onDataChange(e) {
    this.quotesPricingChanged.emit(this.quotesPricingModel);
  }

  onViewFinalQuotes() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'finalQuotes', subSection: null });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
