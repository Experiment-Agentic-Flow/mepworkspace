import { Component, OnInit, Input, Output, EventEmitter, ElementRef, ViewChild } from '@angular/core';
import { MantaEmailRequest } from '../../models/send-quote.model';
import { NgForm } from '@angular/forms';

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

  @ViewChild('sendQuoteTitle', {static:false}) titleEdit: ElementRef;
  @ViewChild('submitQuoteForm', {static:false}) submitQuoteForm: ElementRef;
  editingSubject: boolean = false;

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

  submitForm(form: NgForm){
    if(form.valid){
      this.sendQuote();
      return true;
    }
    return false; // Need to return false or else it submits anyways which leads to weird behavior
  }

  sendQuote() {
    this.sendQuotePanel.emit(this.sendQuoteModel);
  }

  addVendor() {
    this.sendQuoteModel.vendors.push(
      { vendorName: "",
        vendorEmail: "" }
    );
  }

  deleteVendor(index) {
    // Check for valid index, simply do nothing if index is invalid
    if(index < 0 || index > this.sendQuoteModel.vendors.length - 1) {
      return;
    }

    this.sendQuoteModel.vendors.splice(index, 1);
  }

  startEditSubject() {
    this.editingSubject = true;
    setTimeout(()=>{ // For some reason this doesn't work if called inline but always works with 0 timeout
      this.titleEdit.nativeElement.getElementsByTagName('input')[0].select();
    },0); 
  }

  endEditSubject() {
    this.editingSubject = false;
  }

  selectVendorQuoteTitleInput() {
    this.titleEdit.nativeElement.getElementsByTagName('input')[0].select();
  }
}
