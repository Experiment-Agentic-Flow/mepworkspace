import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class ManageDrawingListPage {
  addDrawing = browser.element(by.id('btnAddDrawing'));
  savePhysicalDrawingButton = browser.element(by.css('[data-test="save-changes"]'));
  cancelPhysicalDrawingButton = browser.element(by.css('[data-test="cancel-changes"]'));
  manageDrawingListDialogue = browser.element(by.css('[data-test="manage-drawings"]'));
  drawingNameInputBox = this.manageDrawingListDialogue.element(by.className('dx-texteditor-input'));
  physicalDrawingsGrid = browser.element(by.id('physicalDrawingsGrid')).element(by.css('div[class^="dx-datagrid dx-gridbase"]')).element(by.css('div[class^="dx-datagrid-rowsview"]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
  allDrawings = this.physicalDrawingsGrid.all(by.css('[data-test-field="name"]'));

  async clickAddDrawing() {
    await this.addDrawing.click();
  }

  async enterDrawingName(newDrawing) {
    await this.drawingNameInputBox.clear();
    await this.drawingNameInputBox.sendKeys(newDrawing);
  }

  async clickSaveButton() {
    await this.savePhysicalDrawingButton.click();
    await browserWaitUntilInvisibilityOf(this.addDrawing, 120000);
  }
}