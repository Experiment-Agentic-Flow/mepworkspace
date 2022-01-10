import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class AllDrawingsPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  SelectFilesButton = element(by.css('input[type=file]'));
  DrawingUploadSpinner = element.all(by.css('[class="mep-spinner"]'));
  

  public async UploadFile(filePath: string) {    
    await this.SelectFilesButton.sendKeys(await require('path').resolve('common_e2e_files/pdfs', filePath));
    await _browserWaitHelper.BrowserWaitUntilInvisibilityOf(this.DrawingUploadSpinner, 120000);
  }

} // end AllDrawingsPage
