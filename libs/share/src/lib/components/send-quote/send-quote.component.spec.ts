import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SendQuoteComponent } from './send-quote.component';

describe('SendQuoteComponent', () => {
  let component: SendQuoteComponent;
  let fixture: ComponentFixture<SendQuoteComponent>;
  


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SendQuoteComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    const sendQuoteModel = {
      subject: "Vendor Quote",
      //estimatorName: "",
      fromName: "",
      fromAddress: "",
      //numItems: 69,
      vendors: [
        { vendorName: "",
          vendorEmail: ""
        }
      ],
      //documentType: "excel",
      textContent: "",
      htmlContent: "",
      estimateName: "",
      tenantName: "",
      summary: null,
      attachments: []
    };

    fixture = TestBed.createComponent(SendQuoteComponent);
    component = fixture.componentInstance;
    component.sendQuoteModel = sendQuoteModel;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('cancelSendQuote should emit to close the send quote panel', () => {
    spyOn(component.closeSendQuotePanel, "emit");
    component.cancelSendQuote();
    expect(component.closeSendQuotePanel.emit).toHaveBeenCalledWith("close");
  });

  it('sendQuote should emit the send quote model', () => {
    spyOn(component.sendQuotePanel, "emit");
    component.sendQuote();
    expect(component.sendQuotePanel.emit).toHaveBeenCalledWith(component.sendQuoteModel);
  });

  it('addVendor should add a new empty vendor to the list of vendors', () => {
    
    expect(component.sendQuoteModel.vendors.length).toEqual(1);
    component.addVendor();
    expect(component.sendQuoteModel.vendors.length).toEqual(2);
  });

  it('deleteVendor should delete the correct index', () => {
    expect(component.sendQuoteModel.vendors.length).toEqual(1);
    component.addVendor();
    component.addVendor();
    expect(component.sendQuoteModel.vendors.length).toEqual(3);
    component.sendQuoteModel.vendors[0].vendorName = "first";
    component.sendQuoteModel.vendors[1].vendorName = "second";
    component.sendQuoteModel.vendors[2].vendorName = "third";

    component.deleteVendor(1);
    
    expect(component.sendQuoteModel.vendors.length).toEqual(2);
    expect(component.sendQuoteModel.vendors[1].vendorName).toEqual("third");
  });

  it('deleteVendor should not error if given a bad index', () => {
    expect(component.sendQuoteModel.vendors.length).toEqual(1);
    component.deleteVendor(100);
    component.deleteVendor(-2);
  });
});
