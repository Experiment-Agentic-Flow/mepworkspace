import { browser, by, Key, protractor, ElementFinder, ExpectedConditions, ElementArrayFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { PricedItemsPage } from '../../summary/pricedItems/pages/priced-items.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { ManageDrawingListPage } from './manageDrawingList.page';
import { SystemsPage } from '../../systems/pages/systems.page';

export enum TicksheetGridColumns {
  Picklist,
  ItemDescription,
  Size,
  Quantity,
  DeleteRow
};

export class TicksheetPage {
  menuButton = browser.element(by.id('verticalMenuOpen'));
  systemsDropDownLink = browser.element(by.css('[data-test="systems-link"]'));
  
  drawingSelectBox = browser.element(by.id('drawingSelect'));
  drawingSelectInputBox = this.drawingSelectBox.element(by.css('div[class^="ng-select-container"]')).element(by.css('div[class="ng-value-container"]')).element(by.css('div[class="ng-value"]'));
  drawingDropDown = browser.element(by.className('ng-arrow-wrapper'));
  manageDrawingsListOptionWhenNoDrawings = browser.element(by.css('[data-test="manage-drawings-option"]'));
  manageDrawingsListOptionWhenDrawingsListNotEmpty = browser.element(by.css('[data-test="manage-physical-drawings-option"]'));
  allDrawingsInDropDownList = browser.element(by.tagName('ng-dropdown-panel')).all(by.css('div[class^="ng-option"]'));
  estimateSetUpLink = browser.element(by.css('[data-test="estimate-setup-link"]'));

  //uploading takeoff item
  startTakeoffButton = browser.element(by.id('btnAddItem'));
  cancelEditButton = browser.element(by.id('btnCancelEdit'));
  endTakeoffButton = browser.element(by.id('btnSaveData'));

  nextSummaryButton = browser.element(by.id('btnNavigateSummary'));
  backToEstimateButton = browser.element(by.css('div[class="vertical-menu-estimates"]')).element(by.css('a[href="/"]'));

  picklistDropDown = browser.element(by.id('groupedSystemsSelectBox'));
  picklistDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).all(by.css('[class^="dx-list-group"]')).first();
  allSystemsInPicklistDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).all(by.css('[class^="dx-list-group"]'));
  picklistDropDownListPopUP = browser.element(by.css('[class^="dx-overlay-content dx-popup-normal "]'));

  drawingsTitle = browser.element(by.css('.title-drawings'));
  labourHeader = browser.element(by.css('[data-test-header="unitLabor"]'));
  totalLabourHeader = browser.element(by.css('[data-test-header="laborTotal"]'));
  takeoffLabour = browser.element.all(by.css('.total-title')).first();

  getRequiredPicklistItem(picklistItem: string): ElementFinder {
    return browser.element(by.css('div[title="' + picklistItem + '"]'));
  }

  getRequiredPicklistItemInTicksheetGrid(picklistItem: string): ElementFinder {
    return this.picklistDropDownListPopUP.element(by.css('div[title="' + picklistItem + '"]'));
  }

  getRowInTicksheetGrid(rowNumber: number): ElementFinder {
    return this.allRowsInTicksheetGrid.get(rowNumber);
  }

  getGridCell(rowNumber: number, gridCell: TicksheetGridColumns): ElementFinder {
    if (gridCell === TicksheetGridColumns.Picklist) {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(0);
    } else if (gridCell === TicksheetGridColumns.ItemDescription) {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(1);
    } else if (gridCell === TicksheetGridColumns.Size) {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(2);
    } else if (gridCell === TicksheetGridColumns.Quantity) {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(3);
    } else if (gridCell === TicksheetGridColumns.DeleteRow) {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(8);
    }
  }

  itemsTable = browser.element(by.id('ticksheetGridView')).element(by.css('[class^="dx-datagrid-rowsview dx-datagrid-nowrap "]')).element(by.tagName('table')).element(by.tagName('tbody'));
  allRowsInTicksheetGrid = this.itemsTable.all(by.css('tr[class^="dx-row dx-data-row"]'));
  firstItemRowInTable = this.itemsTable.all(by.css('tr[class^="dx-row dx-data-row"]')).first();
  allColumnsInADataRow = this.firstItemRowInTable.all(by.tagName("td"));
  quantityColumnInDataRow = this.allColumnsInADataRow.get(3).element(by.css('[class^="quantity"]'));

  itemDescriptionDropDownPanel = browser.element(by.id('ticksheetGridView')).element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ticksheetItemSelect ng-select-bottom"]')).element(by.css('[class^="ng-dropdown-panel-items"]'));
  itemDescriptionDropDownList = browser.element(by.id('ticksheetGridView')).element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ticksheetItemSelect ng-select-bottom"]')).element(by.css('[class^="ng-dropdown-panel-items"]')).all(by.tagName('div')).get(1);
  itemDescriptionOptions = this.itemDescriptionDropDownList.all(by.css('div[class^="ng-option ng-option"]'));
  itemDescriptionComboBox = this.allColumnsInADataRow.get(1).element(by.tagName('input'));
  itemDescriptionEnterItem = browser.element(by.css('[bindlabel="itemName"]'));
  itemDescriptionSearchAndCreateItem = browser.element(by.id('createNewItemDiv'));

  sizeDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).element(by.css('[class="dx-scrollview-content"]'));
  sizeDropDownListOptions = this.sizeDropDownList.all(by.css('[class^="dx-item dx-list-item"]'));

  quantityInputBox = browser.element(by.id('tbQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'))

  deleteTakeoffItemImage = this.allColumnsInADataRow.get(8).element(by.id('deleteTakeoffImage'));
  checkButtonToAcceptTakeoffItem = this.allColumnsInADataRow.get(8).element(by.css('i[class^="fas fa-check"]'));

  getAllColumnsInADataRow(): ElementArrayFinder {
    return this.firstItemRowInTable.all(by.tagName("td"));
  }

  async clickMenuButton() {
    await this.menuButton.click();
    await browserWaitUntilElementIsClickable(this.estimateSetUpLink, 120000);
  }

  
  async isEstimateSetUpLinkDisplayed() {
    await this.clickMenuButton();
    return await this.estimateSetUpLink.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })

  }

  async clickEstimateSetUpLink() {
    await this.estimateSetUpLink.click();

  }

  async deleteTakeoffItem(rowNumber: number): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.DeleteRow).click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 12000);
  }

  async updateQuantity(rowNumber: number, newQuantity: number): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.Quantity).click();
    await this.quantityInputBox.click();
    await this.quantityInputBox.clear();
    await this.quantityInputBox.sendKeys(newQuantity);
    await browserWaitUntilElementIsClickable(this.checkButtonToAcceptTakeoffItem, 120000);
    await this.checkButtonToAcceptTakeoffItem.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async updateSize(rowNumber: number, newSize: string): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.Size).click();
    const sizeDropDownListDisplayed = await this.isSizeDropDownListDisplayed();
    if (sizeDropDownListDisplayed === false) {
      await this.getGridCell(rowNumber, TicksheetGridColumns.Size).click();
    }
    const requiredSize = await this.sizeDropDownListOptions.filter(async (sizeOption) => {
      const sizeText = await sizeOption.getText();
      return sizeText === newSize;
    }).first();
    await requiredSize.click();

    await browser.wait(ExpectedConditions.or(
      ExpectedConditions.elementToBeClickable(this.deleteTakeoffItemImage),
      ExpectedConditions.elementToBeClickable(this.checkButtonToAcceptTakeoffItem)), 12000);

    await this.checkButtonToAcceptTakeoffItem.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async getAllValuesForATakeoffItem(): Promise<string[]> {
    const allColumnValues: string[] = [];
    const allColumns = await this.getAllColumnsInADataRow();
    for (let columnIndex = 0; columnIndex <= allColumns.length - 2; columnIndex++) {
      const columnValue = await allColumns[columnIndex].getText();
      allColumnValues.push(columnValue);
    }
    return allColumnValues;
  }

  async selectPicklistItem(picklistItemName: string): Promise<void> {
    await this.allColumnsInADataRow.get(0).click();
    await browserWaitUntilVisibilityOf(this.picklistDropDownList, 120000);
    await this.getRequiredPicklistItem(picklistItemName).click();
  }

  async selectPicklistItemInTicksheetGrid(picklistItemName: string): Promise<void> {
    await this.allColumnsInADataRow.get(0).click();
    await browserWaitUntilVisibilityOf(this.picklistDropDownListPopUP, 120000);
    await this.getRequiredPicklistItemInTicksheetGrid(picklistItemName).click();
  }

  async isItemDescriptionComboBoxDisplayed(): Promise<boolean> {
    return await this.itemDescriptionComboBox.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async selectItemDescription(itemDescription: string): Promise<void> {
    await this.allColumnsInADataRow.get(1).click();
    await this.itemDescriptionDropDownList.click();
    const itemDescriptionComboBoxDisplayed = await this.isItemDescriptionComboBoxDisplayed();
    if (itemDescriptionComboBoxDisplayed === false) {
      await this.allColumnsInADataRow.get(1).click();
    }
    await this.itemDescriptionComboBox.clear();
    await this.itemDescriptionComboBox.sendKeys(itemDescription);
    await this.itemDescriptionComboBox.sendKeys(protractor.Key.ENTER);
  }

  async isSizeDropDownListDisplayed(): Promise<boolean> {
    return await this.sizeDropDownList.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async selectSize(size: string): Promise<void> {
    await this.allColumnsInADataRow.get(2).click();
    const sizeDropDownListDisplayed = await this.isSizeDropDownListDisplayed();
    if (sizeDropDownListDisplayed === false) {
      await this.allColumnsInADataRow.get(2).click();
    }
    const requiredSize = await this.sizeDropDownListOptions.filter(async (sizeOption) => {
      const sizeText = await sizeOption.getText();
      return sizeText === size;
    }).first();
    await requiredSize.click();

    await browser.wait(ExpectedConditions.or(
      ExpectedConditions.elementToBeClickable(this.deleteTakeoffItemImage),
      ExpectedConditions.elementToBeClickable(this.checkButtonToAcceptTakeoffItem)), 12000);
  }

  async enterQuantity(quantity: number): Promise<void> {
    await this.allColumnsInADataRow.get(3).click();
    await this.quantityInputBox.click();
    await this.quantityInputBox.clear();
    await this.quantityInputBox.sendKeys(quantity);
    await browserWaitUntilElementIsClickable(this.checkButtonToAcceptTakeoffItem, 120000);
    await this.checkButtonToAcceptTakeoffItem.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async clickStartTakeoffButton(): Promise<void> {
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
    await this.startTakeoffButton.click();
    await browserWaitUntilVisibilityOf(this.picklistDropDown, 120000);
  }

  async clickCancelEditTakeoffButton(): Promise<void> {
    await browserWaitUntilElementIsClickable(this.cancelEditButton,120000);
    await this.cancelEditButton.click();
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
    await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName), 120000);
  }

  async clickDrawingDropDown(): Promise<void> {
    await this.drawingDropDown.click();
  }

  async isManageDrawingsListOptionDisplayed(): Promise<boolean> {
    return await this.manageDrawingsListOptionWhenNoDrawings.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async clickManageDrawingsListOption(): Promise<void> {
    const manageDrawingsListPage = new ManageDrawingListPage();

    const manageDrawingsListOptionDisplayed = await this.isManageDrawingsListOptionDisplayed();
    if (manageDrawingsListOptionDisplayed === true) {
      await this.manageDrawingsListOptionWhenNoDrawings.click();
    } else {
      await this.manageDrawingsListOptionWhenDrawingsListNotEmpty.click();
    }

    await browserWaitUntilVisibilityOf(manageDrawingsListPage.savePhysicalDrawingButton, 12000);
  }

  async selectDrawing(drawingName: string): Promise<void> {
    await this.clickDrawingDropDown();
    const requiredDrawing = await this.allDrawingsInDropDownList.filter(async (drawing) => {
      const drawingNameInList = await drawing.getText();
      return drawingNameInList === drawingName;
    }).first();
    await browser.actions().mouseMove(requiredDrawing).perform();
    await requiredDrawing.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async getAllPhysicalDrawingsInDropDownList(): Promise<string[]> {
    const physicalDrawings: string[] = [];
    await this.clickDrawingDropDown();
    const noOfDrawings = await this.allDrawingsInDropDownList.count();
    for (let i = 0; i <= noOfDrawings - 1; i++) {
      const drawingName = await this.allDrawingsInDropDownList.get(i).getText();
      physicalDrawings.push(drawingName);
    }
    return physicalDrawings;
  }

  async clickSystmesLink() {
    await this.systemsDropDownLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 12000);
  }

  async navigateToSystemsPage(): Promise<void> {
    await this.menuButton.click();
    await this.clickSystmesLink();
  }

  async getTextInDrawingSelectComboBox(): Promise<string> {
    const defaultDrawing = await this.drawingSelectInputBox.getText();
    return defaultDrawing;
  }

  async isNewSystemDisplayed(systemName): Promise<Boolean> {
    return await this.allSystemsInPicklistDropDownList.then((systemName) => {
      return true;
    }, () => {
      return false;
    })
  }

  async clickPicklistItemColumn(): Promise<void> {
    await this.allColumnsInADataRow.get(0).click();
    await browserWaitUntilVisibilityOf(this.picklistDropDownList, 120000);
  }

  async isPicklistItemDisplayed(picklistItemName: string): Promise<boolean> {
    return await this.getRequiredPicklistItem(picklistItemName).isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    });
  }
  async getDrawingsTitle(): Promise<string> {
    return await this.drawingsTitle.getText();
  }

  async getLabourHeader(): Promise<string> {
    return await this.labourHeader.getText();
  }

  async getTotalLabour(): Promise<string> {
    return await this.totalLabourHeader.getText();
  }

  async getTakeoffLabour(): Promise<string> {
    return await this.takeoffLabour.getText();
  }
}

