import{ browser, by } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class ManageDrawingList{
  
drawingDropDown = browser.element(by.className('ng-arrow-wrapper'));
manageDrawingList = browser.element(by.css('[data-test="manage-drawings-option"]'));
addDrawing = browser.element(by.id('btnAddDrawing'));
manageDrawingListDialogue = browser.element(by.className('drawings-list'));
drawingName = this.manageDrawingListDialogue.element(by.className('dx-texteditor-input'));
drawingsButtons = browser.element(by.className('manage-drawings-buttons'));
saveButton = this.drawingsButtons.element(by.css('[data-test="save-changes"]'));
//functions

async clickDrawingDropDown(){
  await browserWaitUntilVisibilityOf(this.drawingDropDown, 12000);
  await this.drawingDropDown.click();
  await browserWaitUntilVisibilityOf(this.manageDrawingList, 12000);
}

async clickManageDrawingList(){
  await this.manageDrawingList.click();
  await browserWaitUntilVisibilityOf(this.addDrawing,12000);
}

async clickAddDrawing(){
    await this.addDrawing.click();
}

async enterDrawingName(newDrawing){
  await this.drawingName.sendKeys(newDrawing);
}

async clickSaveButton(){
  await this.saveButton.click();
}


}