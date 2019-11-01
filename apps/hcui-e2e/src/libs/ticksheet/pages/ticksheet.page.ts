import { browser, by, Key, protractor } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { PricedItemsPage } from '../../summary/pricedItems/pages/priced-items.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export class TicksheetPage {
  menuButton = browser.element(by.id('verticalMenuOpen'));

  drawingSelectBox = browser.element(by.id('drawingSelect'));
  manageDrawingsListOption = this.drawingSelectBox.element(by.css('[data-test="manage-drawings-option"]'));
  cancelChangesButton = browser.element(by.css('[data-test="cancel-changes"]'));
  saveChangesButton = browser.element(by.css('[data-test="save-changes"]'));
  manageDrawingsPopUp = browser.element(by.css('div[class^="dx-overlay-content dx-popup-normal dx-resizable"]'))
  dropDowList = this.drawingSelectBox.element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ng-select-bottom"]'));
  drawingDropDown = browser.element(by.className('ng-arrow-wrapper'));

  startTakeoffButton = browser.element(by.id('btnAddItem'));
  endTakeoffButton = browser.element(by.id('btnSaveData'));

  nextSummaryButton = browser.element(by.id('btnNavigateSummary'));
  backToEstimateButton = browser.element(by.css('div[class="vertical-menu-estimates"]')).element(by.css('a[href="/"]'));

  picklistDropDown = browser.element(by.id('groupedSystemsSelectBox'));
  picklistDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).all(by.css('[class^="dx-list-group"]')).first();
  copperTypeL955SolderOptionInPicklistDropDown = this.picklistDropDownList.all(by.css('[class^="dx-item dx-list-item"]')).first();

  itemsTable = browser.element(by.id('ticksheetGridView')).element(by.css('[class^="dx-datagrid-rowsview dx-datagrid-nowrap "]')).element(by.tagName('table')).element(by.tagName('tbody'));
  firstItemRowInTable = this.itemsTable.all(by.css('tr[class^="dx-row dx-data-row"]')).first();
  allColumnsInADataRow = this.firstItemRowInTable.all(by.tagName("td"));
  quantityColumnInDataRow = this.allColumnsInADataRow.get(3).element(by.css('[class^="quantity"]'));

  itemDescriptionDropDownList = browser.element(by.id('ticksheetGridView')).element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ticksheetItemSelect ng-select-bottom"]')).element(by.css('[class^="ng-dropdown-panel-items"]')).all(by.tagName('div')).get(1);
  itemDescriptionComboBox = this.allColumnsInADataRow.get(1).element(by.tagName('input'));

  sizeDropDownListOptions = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).element(by.css('[class="dx-scrollview-content"]')).all(by.css('[class^="dx-item dx-list-item"]'));
  
  quantityInputBox = browser.element(by.id('tbQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'))

  deleteTakeoffItemImage = this.allColumnsInADataRow.get(8).element(by.id('deleteTakeoffImage'));

  checkButtonToAcceptTakeoffItem = this.allColumnsInADataRow.get(8).element(by.css('i[class^="fas fa-check"]'));

  async selectTypeLHardCopperTubePE(): Promise<void> {
    await this.allColumnsInADataRow.get(1).click();
    await this.itemDescriptionDropDownList.click();
    await this.itemDescriptionComboBox.clear();
    await this.itemDescriptionComboBox.sendKeys('Type' + protractor.Key.ENTER);
  }

  async selectSize1(): Promise<void> {
    await this.allColumnsInADataRow.get(2).click();
    await this.sizeDropDownListOptions.get(5).click();
    await browserWaitUntilElementIsClickable(this.deleteTakeoffItemImage, 120000);
  }

  //async clickCheckButtonToAcceptTakeoff(): Promise<void>

  async enterQuantity(quantity: number): Promise<void> {
    await this.allColumnsInADataRow.get(3).click();
    await this.quantityInputBox.clear();
    await this.quantityInputBox.sendKeys(quantity + protractor.Key.ENTER);
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async clickStartTakeoffButton(): Promise<void> {
    await this.startTakeoffButton.click();
    await browserWaitUntilVisibilityOf(this.picklistDropDown, 120000);
  }

  async selectCopperTypeL955Solder(): Promise<void> {
    await this.picklistDropDown.click();
    await browserWaitUntilVisibilityOf(this.picklistDropDownList, 120000);
    await this.copperTypeL955SolderOptionInPicklistDropDown.click();
    await browserWaitUntilInvisibilityOf(this.copperTypeL955SolderOptionInPicklistDropDown, 120000);
  }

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

  async clickEndTakeoffButton(): Promise<void> {
    await this.endTakeoffButton.click();
    await browserWaitUntilElementIsClickable(this.nextSummaryButton, 120000);
  }

  async clickNextSummaryButton(): Promise<void> {
    const pricedItemsPage = new PricedItemsPage();
    
    await this.nextSummaryButton.click();
    await browserWaitUntilElementIsClickable(pricedItemsPage.closeoutLink, 1200000);
  }

  async clickBackToEstimateButton(estimateName): Promise<void> {
    const estimatesPage = new EstimatesPage();
    await this.menuButton.click();
    await this.backToEstimateButton.click();
    await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName),120000);
  }
}

