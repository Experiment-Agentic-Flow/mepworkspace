import { Component, EventEmitter, Input, Output } from '@angular/core';
@Component({
  selector: 'mep-summary-header',
  templateUrl: './summary-header.component.html',
  styleUrls: ['./summary-header.component.scss']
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
  
  constructor() { }

  onDownloadBom() {
    this.downloadBomTriggered.emit();
  }
  
  onSendQuote() {
    this.sendQuoteTriggered.emit();
  }
}
