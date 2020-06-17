import { browser, by, protractor, ElementFinder, ExpectedConditions, ElementArrayFinder, element } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { PricedItemsPage } from '../../summary/pricedItems/pages/priced-items.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { ManageDrawingListPage } from './manageDrawingList.page';
import { SearchAndCreateNewItemPopUpPage } from './searchAndCreateNewItemPopUp.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';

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
  drawingDropDown = browser.element.all(by.className('ng-arrow-wrapper')).first();
  manageDrawingsListOptionWhenNoDrawings = browser.element(by.css('[data-test="manage-drawings-option"]'));
  manageDrawingsListOptionWhenDrawingsListNotEmpty = browser.element(by.css('[data-test="manage-physical-drawings-option"]'));
  allDrawingsInDropDownList = browser.element(by.tagName('ng-dropdown-panel')).all(by.css('div[class^="ng-option"]'));
  estimateSetUpLink = browser.element(by.css('[data-test="estimate-setup-link"]'));

  //uploading takeoff item
  startTakeoffButton = browser.element(by.id('btnAddNewTakeoff'));
  cancelEditTakeoffButton = browser.element(by.id('btnCancelNewTakeoff'));
  endTakeoffButton = browser.element(by.id('btnSaveData'));
  cancelTakeoffButton = browser.element(by.id('btnCancelNewTakeoff'));

  takeoffListSelectCell = element(by.id('addNewTakeoffSystemSelect'));
  itemSelectCell = element(by.id('addNewTakeoffItemSelect'));
  itemsDropDownOptions = this.itemSelectCell.element(by.tagName('ng-dropdown-panel')).element(by.css('[class^="ng-dropdown-panel-items"]')).all(by.tagName('div')).get(1).all(by.css('div[class^="ng-option ng-option-child"]'));
  itemSelectInputBox = this.itemSelectCell.element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
  addTakeoffRow = element(by.id('main-content')).element(by.tagName('mep-add-takeoff')).element(by.css('[class="row add-takeoff-row"]'));
  sizeSelectCell = this.addTakeoffRow.all(by.css('[class^="grid-takeoff grid-takeoff-size"]')).last().element(by.tagName('input'));

  nextSummaryButton = browser.element(by.id('btnNavigateSummary'));
  backToEstimateButton = browser.element(by.css('div[class="vertical-menu-estimates"]')).element(by.css('a[href="/"]'));

  takeoffListDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).all(by.css('[class^="dx-list-group"]')).first();
  takeoffListDropDownListPopUP = browser.element(by.css('[class^="dx-overlay-content dx-popup-normal "]'));

  drawingsTitle = browser.element(by.css('.title-drawings'));
  labourHeader = browser.element(by.css('[data-test-header="unitLabor"]'));
  totalLabourHeader = browser.element(by.css('[data-test-header="laborTotal"]'));
  takeoffLabour = browser.element.all(by.css('.total-title')).first();

  itemsTable = browser.element(by.id('ticksheetGridView')).element(by.css('[class^="dx-datagrid-rowsview dx-datagrid-nowrap "]')).element(by.tagName('table')).element(by.tagName('tbody'));
  allRowsInTicksheetGrid = this.itemsTable.all(by.css('tr[class^="dx-row dx-data-row"]'));

  itemDescriptionDropDownList = browser.element(by.id('ticksheetGridView')).element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ticksheetItemSelect ng-select-bottom"]')).element(by.css('[class^="ng-dropdown-panel-items"]')).all(by.tagName('div')).get(1);
  itemDescriptionOptions = this.itemDescriptionDropDownList.all(by.css('div[class^="ng-option ng-option"]'));
  itemDescriptionEnterItem = browser.element(by.css('[bindlabel="itemName"]'));
  itemDescriptionSearchAndCreateItem = browser.element(by.id('createNewItemDivNewTakeoff'));

  sizeDropDownList = element(by.id('main-content')).element(by.tagName('mep-add-takeoff')).element(by.css('[class^="ng-dropdown-panel ticksheetItemSelect grid-takeoff grid-takeoff-size"]'));
  sizeDropDownListOptions = this.sizeDropDownList.all(by.css('[class^="ng-option"]'));
  itemDropDownListOption = element.all(by.css('.ng-dropdown-panel-items .ng-option'));

  newTakeoffItemQuantityInputBox = browser.element(by.id('tbNewTakeoffQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'));
  quantityInputBoxInTicksheetGrid =  browser.element(by.id('tbQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'));

  deleteTakeoffItemImage = this.getGridCell(10, TicksheetGridColumns.DeleteRow).element(by.id('deleteTakeoffImage'));
  checkButtonToAcceptTakeoffItem = this.getGridCell(10, TicksheetGridColumns.DeleteRow).element(by.css('i[class^="fas fa-check"]'));

  itemGridRow = element.all(by.css('.dx-data-row'));
  sizeGridColumn = element(by.css('[aria-label="Column Size"]'));
  sizeTakeoffSelectBox = element(by.css('.grid-takeoff-size .ng-select-container'));

  getSizeInputBox(rowNumber: number): ElementFinder {
    return this.getGridCell(rowNumber, TicksheetGridColumns.Size).element(by.css('ng-select[class^="ticksheetItemSelect ng-select"]')).element(by.tagName('input'));
  }
  
  getRequiredTakeoffListItem(takeoffListItem: string): ElementFinder {
    return browser.element(by.css('div[title="' + takeoffListItem + '"]'));
  }

  getRequiredTakeoffListItemInNextAddRow(takeoffListItem: string): ElementFinder {
    return this.takeoffListDropDownList.element(by.css('div[title="' + takeoffListItem + '"]'));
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
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(10);
    }
  }

  getAllColumnsInADataRow(rowNumber: number): ElementArrayFinder {
    return this.getRowInTicksheetGrid(rowNumber).all(by.tagName("td"));
  }

  async navigateToScheduleItemsPage(): Promise<void> {
    const estimateSetUpPage = new EstimateSetupPage();

    await this.clickMenuButton();
    await this.clickEstimateSetUpLink();
    await estimateSetUpPage.clickScheduleItemsLink();
  }

  async clickSearchAndCreateItemLink(): Promise<void> {
    const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();
    
    await this.itemDescriptionSearchAndCreateItem.click();
    await browserWaitUntilVisibilityOf(searchAndCreateNewItemPopUpPage.searchAndCreateNewItemPopUp, 120000);
  }

  async getAllItemsInDropDownList(): Promise<string[]> {
    const allItemDescriptions: string[] = [];
    const noOfItemDescriptions = await this.itemsDropDownOptions.count();
    for(let i = 0; i<= noOfItemDescriptions-1; i++){
      const itemDescription = await this.itemsDropDownOptions.get(i).getText();
      allItemDescriptions.push(itemDescription);
    }
    return allItemDescriptions;
  }

  async clickItemSelectCell(): Promise<void> {
    await this.itemSelectCell.click();
  }

  async clickMenuButton(): Promise<void> {
    await this.menuButton.click();
    await browserWaitUntilElementIsClickable(this.estimateSetUpLink, 120000);
  }

  async isEstimateSetUpLinkDisplayed(): Promise<boolean> {
    await this.clickMenuButton();
    return await this.estimateSetUpLink.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })

  }

  async clickEstimateSetUpLink(): Promise<void> {
    await this.estimateSetUpLink.click();
  }

  async deleteTakeoffItem(rowNumber: number): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.DeleteRow).click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 12000);
  }

  async updateQuantity(rowNumber: number, newQuantity: number): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.Quantity).click();
    await this.quantityInputBoxInTicksheetGrid.clear();
    await this.quantityInputBoxInTicksheetGrid.sendKeys(newQuantity + protractor.Key.ENTER);
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async getAllValuesForATakeoffItem(rowNumber: number = 0): Promise<string[]> {
    const allColumnValues: string[] = [];
    const allColumns = await this.getAllColumnsInADataRow(rowNumber);
    for (let columnIndex = 0; columnIndex <= allColumns.length - 2; columnIndex++) {
      const columnValue = await allColumns[columnIndex].getText();
      allColumnValues.push(columnValue);
    }
    return allColumnValues;
  }

  async isTakeoffListDropDownListDisplayed(): Promise<boolean> {
    return await this.takeoffListDropDownList.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async clickCancelTakeoffButton(): Promise<void> {
    await this.cancelTakeoffButton.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 12000);
  }

  async clickTakeoffListSelectCell(): Promise<void> {
    const takeoffListDropDownListDisplayed = await this.isTakeoffListDropDownListDisplayed();
    if (takeoffListDropDownListDisplayed === false) {
      await this.takeoffListSelectCell.click();
      await browserWaitUntilVisibilityOf(this.takeoffListDropDownList, 12000);
    } else { }
  }

  async selectTakeoffListItem(takeoffListItem: string): Promise<void> {
    const takeoffListDropDownListDisplayed = await this.isTakeoffListDropDownListDisplayed();
    if (takeoffListDropDownListDisplayed === false) {
      await this.clickTakeoffListSelectCell();
      await browser.actions().mouseMove(this.takeoffListDropDownList).perform();
      await browserWaitUntilElementIsClickable(this.getRequiredTakeoffListItem(takeoffListItem), 12000);
      await browser.actions().mouseMove(this.getRequiredTakeoffListItem(takeoffListItem)).perform();
      await this.getRequiredTakeoffListItemInNextAddRow(takeoffListItem).click();
    } else {
      await browser.actions().mouseMove(this.getRequiredTakeoffListItem(takeoffListItem)).perform();
      await this.getRequiredTakeoffListItem(takeoffListItem).click();
    }
  }

  async isItemSelectInputBoxDisplayed(): Promise<boolean> {
    return await this.itemSelectInputBox.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async selectItem(item: string): Promise<void> {
    const takeoffItemSelectInputBoxDisplayed = await this.isItemSelectInputBoxDisplayed();
    if (takeoffItemSelectInputBoxDisplayed === false) {
      await this.itemSelectCell.click();
    }
    await this.itemSelectInputBox.clear();
    await this.itemSelectInputBox.sendKeys(item);
    await this.itemSelectInputBox.sendKeys(protractor.Key.ENTER);
  }

  async selectExistingItem(itemName: string): Promise<void> {
    await this.itemSelectCell.click();
    const requiredItem = await this.itemDropDownListOption.filter(async (itemOption) => {
      const itemText = await itemOption.getText();
      return itemText === itemName;
    }).first();
    await requiredItem.click();
  }

  async isSizeDropDownListDisplayed(): Promise<boolean> {
    return await this.sizeDropDownList.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async selectSize(size: string): Promise<void> {
    const sizeDropDownListDisplayed = await this.isSizeDropDownListDisplayed();
    if (sizeDropDownListDisplayed === false) {
      await this.sizeSelectCell.click();
    }
    const requiredSize = await this.sizeDropDownListOptions.filter(async (sizeOption) => {
      const sizeText = await sizeOption.getText();
      return sizeText === size;
    }).first();
    await requiredSize.click();
  }

  async updateSize(rowNumber: number, newSize: string): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.Size).click();
    await this.selectSize(newSize);

    await browser.wait(ExpectedConditions.or(
     // ExpectedConditions.elementToBeClickable(this.deleteTakeoffItemImage),
      ExpectedConditions.elementToBeClickable(this.checkButtonToAcceptTakeoffItem)), 12000);

    await this.checkButtonToAcceptTakeoffItem.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async enterQuantity(quantity: number): Promise<void> {
    await this.newTakeoffItemQuantityInputBox.click();
    await this.newTakeoffItemQuantityInputBox.clear();
    await this.newTakeoffItemQuantityInputBox.sendKeys(quantity);
    await this.newTakeoffItemQuantityInputBox.sendKeys(protractor.Key.ENTER);
    await this.clickCancelTakeoffButton();
    await browser.sleep(2500);
  }

  async isStartTakeoffButtonDisplayed(): Promise<boolean> {
    return await this.startTakeoffButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async clickStartTakeoffButton(): Promise<void> {
    const startTakeoffButtonDisplayed = await this.isStartTakeoffButtonDisplayed();
    if (startTakeoffButtonDisplayed === false) { } else {
      await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
      await this.startTakeoffButton.click();
    }
  }

  async clickCancelEditTakeoffButton(): Promise<void> {
    await browserWaitUntilElementIsClickable(this.cancelEditTakeoffButton, 120000);
    await this.cancelEditTakeoffButton.click();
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

  async isTakeoffListItemDisplayed(takeoffListItem: string): Promise<boolean> {
    return await this.getRequiredTakeoffListItem(takeoffListItem).isDisplayed().then(() => {
      return true;
    }, () => {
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

  async verifyAddedItemToTakeoffInGrid(rowFlag:number,dataArray){
    let itemContent : ElementArrayFinder = this.itemGridRow.get(rowFlag).all(by.css('[role="gridcell"]'));
    expect(itemContent.get(0).getText()).toContain(dataArray.picklist);
    expect(itemContent.get(1).getText()).toContain(dataArray.itemName);
    if(dataArray.size != "")
    {
      expect(itemContent.get(2).getText()).toContain(dataArray.size);
    }
    expect(itemContent.get(3).getText()).toContain(dataArray.quanValidate);
    expect(itemContent.get(4).getText()).toContain(dataArray.priceValidate);
    expect(itemContent.get(5).getText()).toContain(dataArray.discountMultiplier);
    expect(itemContent.get(6).getText()).toContain(dataArray.netPrice);
    expect(itemContent.get(7).getText()).toContain(dataArray.labourHrs);
    expect(itemContent.get(8).getText()).toContain(dataArray.totalPrice);
    expect(itemContent.get(9).getText()).toContain(dataArray.totalLabourHrs);
  }

  async isSizeColumnDisplayedWhileTakeoff(): Promise<boolean> {
    return await this.sizeTakeoffSelectBox.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  }

  async isSizeColumnDisplayedInGrid(): Promise<boolean> {
    return await this.sizeGridColumn.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

}

