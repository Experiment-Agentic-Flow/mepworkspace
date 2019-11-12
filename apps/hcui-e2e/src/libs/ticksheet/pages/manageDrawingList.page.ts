import { browser, by, ElementFinder } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { TicksheetPage } from './ticksheet.page';

export class ManageDrawingListPage {
  addDrawing = browser.element(by.id('btnAddDrawing'));
  savePhysicalDrawingButton = browser.element(by.css('[data-test="save-changes"]'));
  cancelPhysicalDrawingButton = browser.element(by.css('[data-test="cancel-changes"]'));
  manageDrawingListDialogue = browser.element(by.css('[data-test="manage-drawings"]'));
  drawingNameInputBox = this.manageDrawingListDialogue.element(by.className('dx-texteditor-input'));
  physicalDrawingsGrid = browser.element(by.id('physicalDrawingsGrid')).element(by.css('div[class^="dx-datagrid dx-gridbase"]')).element(by.css('div[class^="dx-datagrid-rowsview"]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
  allDrawings = this.physicalDrawingsGrid.all(by.css('[data-test-field="name"]'));
  dialogMessage = browser.element(by.className('dx-dialog-message'));
  okButtonOnDialog = browser.element(by.css('div[aria-label="OK"]'));
  
  getDeleteDrawingIcon(row:number): ElementFinder { return browser.element(by.id('delete-drawing-'+row))};

  async deleteDrawing(row:number): Promise<void> {
    await this.getDeleteDrawingIcon(row).click();
  }

  async clickAddDrawing(): Promise<void> {
    await this.addDrawing.click();
  }

  async enterDrawingName(newDrawing): Promise<void> {
    await this.drawingNameInputBox.clear();
    await this.drawingNameInputBox.sendKeys(newDrawing);
  }

  async clickSaveButton(): Promise<void> {
    const ticksheetPage = new TicksheetPage();

    await this.savePhysicalDrawingButton.click();
    await browserWaitUntilVisibilityOf(ticksheetPage.drawingDropDown, 120000);
  }

  async getDialogMessage(): Promise<string> {
    const dialogMessage = await this.dialogMessage.getText();
    return dialogMessage;
  }

  async clickOkButtonOnRemoveDrawingDialog(): Promise<void> {
    await this.okButtonOnDialog.click();
    await browserWaitUntilInvisibilityOf(this.dialogMessage, 120000);
  }
}