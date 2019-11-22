import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SendQuote } from '../../models/send-quote.model';

@Component({
  selector: 'mep-send-quote',
  templateUrl: './send-quote.component.html',
  styleUrls: ['./send-quote.component.scss']
})
export class SendQuoteComponent implements OnInit {

  sendQuoteModel: SendQuote;
  @Output() closeSendQuotePanel = new EventEmitter<any>();

  @Input() showSendQuotePanel: boolean;

  vendorList;

  constructor() { }

  ngOnInit() {
    this.sendQuoteModel = {
      quoteName: "Vendor Quote Name",
      estimatorName: "",
      estimatorEmail: "",
      numItems: 69,
      vendors: [
        { vendorName: "",
          vendorEmail: ""
        }
      ],
      documentType: "excel",
      message: ""
    }

    this.vendorList = [
      { company: "",
        email: ""
      }
    ];
  }

  onDocTypeChange(val) {
    console.log("doc type changed");
  }

  cancelSendQuote(){
    this.closeSendQuotePanel.emit("close");
  }

}
