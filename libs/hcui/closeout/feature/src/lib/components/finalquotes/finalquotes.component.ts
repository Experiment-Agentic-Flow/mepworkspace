import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { QuotesPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finalquotes',
  templateUrl: './finalquotes.component.html',
  styleUrls: ['./finalquotes.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinalquotesComponent implements OnInit {
  @Input() quotesPricingModel: QuotesPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Output() quotesPricingChanged: EventEmitter<QuotesPricingModel> = new EventEmitter();

  ngOnInit() {}

  onDataChange(e) {
    this.quotesPricingChanged.emit(this.quotesPricingModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
