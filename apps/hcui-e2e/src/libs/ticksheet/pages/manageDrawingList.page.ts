import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class ManageDrawingList {
  addDrawing = browser.element(by.id('btnAddDrawing'));
  manageDrawingListDialogue = browser.element(by.className('drawings-list'));
  drawingName = this.manageDrawingListDialogue.element(by.className('dx-texteditor-input'));
  drawingsButtons = browser.element(by.className('manage-drawings-buttons'));
  saveButton = this.drawingsButtons.element(by.css('[data-test="save-changes"]'));

  async clickAddDrawing() {
    await this.addDrawing.click();
  }

  async enterDrawingName(newDrawing) {
    await this.drawingName.sendKeys(newDrawing);
  }

  async clickSaveButton() {
    await this.saveButton.click();
    await browserWaitUntilInvisibilityOf(this.addDrawing, 120000);
  }
}