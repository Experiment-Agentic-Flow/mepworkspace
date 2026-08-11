import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { SubContractor } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-subquote',
  templateUrl: './subquote.component.html',
  styleUrls: ['./subquote.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubquoteComponent implements OnInit {
  @Input() subContractor: SubContractor;
  @Input() isEditing: boolean;
  @Input() index: number;
  @Input() currencySymbol$: Observable<string>;

  @Output() beginEdit = new EventEmitter<SubContractor>();
  @Output() acceptEdit = new EventEmitter<SubContractor>();
  @Output() deleteSubContractor = new EventEmitter<SubContractor>();
  @Output() useQuote = new EventEmitter<SubContractor>();
  @Output() updateQuote = new EventEmitter<SubContractor>();

  constructor() {}

  ngOnInit() {}

  useQuoteForSubContractor(e: SubContractor) {
    this.useQuote.emit(e);
  }

  updateQuoteValue(e: SubContractor) {
    this.updateQuote.emit(e);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
