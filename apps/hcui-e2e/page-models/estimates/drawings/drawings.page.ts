import { browser, by, element } from 'protractor';
import { EventHandler } from '../../../common/handlers/event-handler';

export class DrawingPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  continueWithoutDrawingButton = element(by.id('btnNavigateTicksheet'));
  drawingName = element.all(by.css('[data-test="drawing-name"]'));
  drawingUploadedDateTime = element.all(by.css('div[data-test="drawing-upload-date"]'));
  yellowDrawingConversionSpinner = element(by.css('[data-test="drawing-converting-indicator"]'));
  
  async clickContinueWithoutDrawingButton() {
    await this.EventHandler.Click(this.continueWithoutDrawingButton);
    await browser.sleep(2500);
  };

  public async GetTextDrawingName(index?) {
    return index == null
      ? await this.EventHandler.GetElementText(this.drawingName.get(0))
      : await this.EventHandler.GetElementText(this.drawingName, index);
  };

  public async GetTextDrawingUploadedDateTime(index?) {
    return index == null
      ? await this.EventHandler.GetElementText(this.drawingUploadedDateTime.get(0))
      : await this.EventHandler.GetElementText(this.drawingUploadedDateTime, index);
  };


  
}
