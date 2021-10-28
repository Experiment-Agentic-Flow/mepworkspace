import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class DrawingsPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  SelectFilesButton = element(by.css('input[type=file]'));
  FileUploaderFileName = element(by.className('dx-fileuploader-file-name'));
  FileUploaderFileSize = element(by.className('dx-fileuploader-file-size'));
  FileUploaderFileStatusMessage = element(by.className('dx-fileuploader-file-status-message'));
  DrawingName = element.all(by.css('[data-test="drawing-name"]'));
  DrawingScale = element.all(by.css('[data-test="drawing-scale"]'));
  DrawingUploadDateTime = element(by.css('[data-test="drawing-upload-date"]'));
  AllDrawingsInTheDrawingList = element(by.id('drawing-list')).all(by.className('dx-item dx-list-item'));
  NextSelectSystemsButton = element(by.id('btnNextSystems'));
  ContinueWithoutDrawingsLink = element(by.id('btnNavigateTicksheet'));
  NextScheduleItemsButton = element(by.id('select-systems-button'));
  NextBeginTakeoffButton = element(by.id('nextTakeOffButton'));
  TakeoffLink = element(by.id('takeoff-link'));
  SummaryLink = element(by.id('summary-link'));
  CloseoutLink = element(by.id('closeout-link'));
  ContinueWithDrawingsLink = element(by.id('btnNavigateScheduledItems'));
  DrawingUploadDate = element(by.css('[data-test-field="createdDate"]'));

  public async UploadFile(filePath: string): Promise<any> {    
    await this.SelectFilesButton.sendKeys(await require('path').resolve('common_e2e_files/pdfs', filePath));
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingUploadDate, 120000);
  }

  public async GetNumberOfDrawingsInTheList(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AllDrawingsInTheDrawingList);
    return await this.AllDrawingsInTheDrawingList.count();
  }

  public async GetFileUploaderFileName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.FileUploaderFileName);
    return await this.FileUploaderFileName.getText();
  }

  public async GetFileUploaderFileSize(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.FileUploaderFileSize);
    return await this.FileUploaderFileSize.getText();
  }

  public async GetFileUploaderFileStatusMessage(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.FileUploaderFileStatusMessage);
    return await this.FileUploaderFileStatusMessage.getText();
  }

  public async GetDrawingName(rowNumber): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingName);
    return await this.DrawingName.get(rowNumber).getText();
  }

  public async GetDrawingScale(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingScale);
    return await this.DrawingScale.first().getText();
  }

  public async GetDrawingUploadDateTime(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingUploadDateTime);
    return await this.DrawingUploadDateTime.getText();
  }

  public async ClickNextSelectSystemsButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilVisibilityOf(this.NextSelectSystemsButton);
    await this.NextSelectSystemsButton.click();
  }

  public async ClickContinueWithoutDrawingsLink(): Promise<any> {
    await this.EventHandler.Click(this.ContinueWithoutDrawingsLink);
  }

  public async ClickNextScheduleItemsButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilVisibilityOf(this.NextScheduleItemsButton);
    await this.NextScheduleItemsButton.click();
  }

  public async ClickNextBeginTakeoffButton(): Promise<any> {
    await browser.sleep(2000);
    await _browserWaitHelper.BrowserWaitUntilVisibilityOf(this.NextBeginTakeoffButton);
    await this.NextBeginTakeoffButton.click();
  }

  public async ClickTakeoffLink(): Promise<any> {
    await this.EventHandler.Click(this.TakeoffLink);
  }

  public async ClickSummaryLink(): Promise<any> {
    await this.EventHandler.Click(this.SummaryLink);
  }

  public async ClickCloseoutLink(): Promise<any> {
    await this.EventHandler.Click(this.CloseoutLink);
  }

  // this method is used by the LCC team, because the Galaxi team has implemented a new feature for upload drawings. 
  public async ClickContinueWithDrawingsLink(): Promise<any> {
    await this.EventHandler.Click(this.ContinueWithDrawingsLink);
  }

  // this method is temporary and is used by the LCC team, because the Galaxi team has implemented a new feature for upload drawings. 
  public async UploadFile2(filePath: string): Promise<any> {
    await this.SelectFilesButton.sendKeys(await require('path').resolve('common_e2e_files/pdfs', filePath));
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingUploadDate, 120000);
  }

} // end UploadDrawingsPage
