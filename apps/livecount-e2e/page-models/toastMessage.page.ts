import { by, element } from 'protractor/built';
import { EventHandler } from "../../hcui-e2e/common/handlers/event-handler";

export class ToastMessagePage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  //element locators
  greenToastMessage = element.all(by.className('dx-toast-message'));
  mergeAnnotationBlueToaster = element(by.css('[class="annotationMergeToastContainer"]')).element(by.css('[class="toast show snack-info"]'));
  mergeAnnotationBlueToasterCancelButton = element(by.css('[class="annotationMergeToastContainer"]')).element(by.id('cancelMergeButton'));
  yellowWarningToaster = element(by.css('[class="dx-overlay-content dx-toast-warning dx-toast-content dx-resizable"]')).element(by.css('[class="dx-toast-message"]'));

  public async greenToasterVerified(): Promise <any> {
    await this.EventHandler.GetElementText(this.greenToastMessage,0)
  };

  public async GetTextMergeAnnotationBlueToaster(): Promise <any> {
    return await this.EventHandler.GetElementText(this.mergeAnnotationBlueToaster)
  };

  public async ClickCancelMergeAnnotationBlueToaster(): Promise <any> {
    await this.EventHandler.Click(this.mergeAnnotationBlueToasterCancelButton)
  };

  public async GetTextYellowWarningToaster(): Promise <any> {
    return await this.EventHandler.GetElementText(this.yellowWarningToaster)
  };

}; // end ToastMessagePage