import { browser, by } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';


export class TicksheetPage {
  menuButton = browser.element(by.id('verticalMenuOpen'));
  drawingSelectBox = browser.element(by.id('drawingSelect'));
  manageDrawingsListOption = this.drawingSelectBox.element(by.css('[data-test="manage-drawings-option"]'));
  cancelChangesButton = browser.element(by.css('[data-test="cancel-changes"]'));
  saveChangesButton = browser.element(by.css('[data-test="save-changes"]'));
  manageDrawingsPopUp = browser.element(by.css('div[class^="dx-overlay-content dx-popup-normal dx-resizable"]'))
  dropDowList = this.drawingSelectBox.element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ng-select-bottom"]'));
  drawingDropDown = browser.element(by.className('ng-arrow-wrapper'));

  async clickDrawingDropDown() {
    await browserWaitUntilVisibilityOf(this.drawingDropDown, 12000);
    await this.drawingDropDown.click();
    await browserWaitUntilVisibilityOf(this.manageDrawingsListOption, 12000);
  }

  async clickManageDrawingsListOption() {
    await this.manageDrawingsListOption.click();
    await browserWaitUntilVisibilityOf(this.saveChangesButton, 12000);
  }

  async isManageDrawingsPopUpDisplayed() {
    return this.manageDrawingsPopUp.isDisplayed();
  }

  async clickSelectDrawingBox() {
    await this.drawingSelectBox.click();
    await browserWaitUntilVisibilityOf(this.dropDowList, 10000);
  }
}

