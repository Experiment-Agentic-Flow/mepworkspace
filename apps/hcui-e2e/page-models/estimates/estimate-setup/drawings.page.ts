import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class DrawingsPage {
  SelectFilesButton = element(by.css('input[type=file]'));
  FileUploaderFileName = element(by.className('dx-fileuploader-file-name'));
  FileUploaderFileSize = element(by.className('dx-fileuploader-file-size'));
  FileUploaderFileStatusMessage = element(by.className('dx-fileuploader-file-status-message'));
  DrawingName = element.all(by.css('[data-test="drawing-name"]'));
  DrawingScale = element.all(by.css('[data-test="drawing-scale"]'));
  DrawingUploadDateTime = element(by.css('[data-test="drawing-upload-date"]'));
  AllDrawingsInTheDrawingList = element(by.id('drawing-list')).all(by.className('dx-item dx-list-item'));
  NextSelectSystemsButton = element(by.id('btnNextSystems'));
  ContinueWithoutDrawingsLink = element(by.id('no-drawings-systems-link'));
  NextScheduleItemsButton = element(by.id('select-systems-button'));

  public async UploadFile(filePath: string): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ContinueWithoutDrawingsLink);
    await this.SelectFilesButton.sendKeys(await require('path').resolve('common_e2e_files/pdfs', filePath));
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingUploadDateTime, 120000);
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
    await _browserWaitHelper.BrowserWaitUntilVisibilityOf(this.ContinueWithoutDrawingsLink);
    await this.ContinueWithoutDrawingsLink.click();
  }

  public async ClickNextScheduleItemsButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilVisibilityOf(this.NextScheduleItemsButton);
    await this.NextScheduleItemsButton.click();
  }
} // end UploadDrawingsPage
