import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-summary-header',
  templateUrl: './summary-header.component.html',
  styleUrls: ['./summary-header.component.scss'],
})
export class SummaryHeaderComponent {
  @Input() downloadBomButtonText: string;
  @Input() showDownloadBomButton = false;
  @Input() disableDownloadBomButton = true;
  @Output() downloadBomTriggered: EventEmitter<any> = new EventEmitter();

  @Input() sendQuoteButtonText: string;
  @Input() showSendQuoteButton = false;
  @Input() disableSendQuoteButton = true;
  @Output() sendQuoteTriggered: EventEmitter<any> = new EventEmitter();

  @Input() getPriceButtonText: string;
  @Input() showGetPriceButton = false;
  @Input() disableGetPriceButton = true;
  @Input() getPriceButtonDisabledTooltip: string;

  constructor(private router: Router) {}

  onDownloadBom() {
    this.downloadBomTriggered.emit();
  }

  onSendQuote() {
    this.sendQuoteTriggered.emit();
  }

  onGetPrice() {
    this.router.navigate(['/summary/pricing']);
  }
}
