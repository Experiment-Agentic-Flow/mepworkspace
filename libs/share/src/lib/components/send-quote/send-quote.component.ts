import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MantaEmailRequest } from '../../models/send-quote.model';

@Component({
  selector: 'mep-send-quote',
  templateUrl: './send-quote.component.html',
  styleUrls: ['./send-quote.component.scss']
})
export class SendQuoteComponent implements OnInit {

 // sendQuoteModel: EmailRequest;
  @Output() closeSendQuotePanel = new EventEmitter<any>();
  @Output() sendQuotePanel = new EventEmitter<any>();
  @Input() showSendQuotePanel: boolean;
  @Input() sendQuoteModel: MantaEmailRequest;
  @Input() numSelected: number;
  vendorList;

  constructor() { }

  ngOnInit() {

    //const spysendQuoteModel = this.sendQuoteModel;
    // this.sendQuoteModel = {
    //   subject: "Vendor Quote Name",
    //   //estimatorName: "",
    //   fromName: "",
    //   fromAddress: "",
    //   //numItems: 69,
    //   vendors: [
    //     { vendorName: "",
    //       vendorEmail: ""
    //     }
    //   ],
    //   //documentType: "excel",
    //   textContent: "",
    //   htmlContent: "",
    //   attachments: []
    // }

    // this.vendorList = [
    //   { company: "",
    //     email: ""
    //   }
    // ];
  }

  onDocTypeChange(val) {
    console.log("doc type changed");
  }

  cancelSendQuote(){
    this.closeSendQuotePanel.emit("close");
  }

  sendQuote(){
    this.sendQuotePanel.emit(this.sendQuoteModel);
  }

  addVendor() {
    this.sendQuoteModel.vendors.push(
      { vendorName: "",
        vendorEmail: "" }
    );
  }

}
