import { browser, by, protractor, ElementFinder, ExpectedConditions, ElementArrayFinder, element } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { PricedItemsPage } from '../../summary/pricedItems/pages/priced-items.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { ManageDrawingListPage } from './manageDrawingList.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';
import { AddTakeoffPage } from '../../takeoff-ticksheet/pages/add-takeoff.page';
import { NavigationMenuPage } from '../../takeoff-ticksheet/pages/navigation-menu.page';
import { openContentSearchPopUp } from '../../takeoff-ticksheet/content-search/utils/content-search.util';

export enum TicksheetGridColumns {
  Picklist,
  ItemDescription,
  Size,
  Quantity,
  DeleteRow
};

export class TicksheetPage {
  navigationMenu = new NavigationMenuPage();
  menuButton = browser.element(by.id('verticalMenuOpen'));

  drawingSelectBox = browser.element(by.id('drawingSelect'));
  drawingSelectInputBox = this.drawingSelectBox.element(by.css('div[class^="ng-select-container"]')).element(by.css('div[class="ng-value-container"]')).element(by.css('div[class="ng-value"]'));
  drawingDropDown = browser.element.all(by.className('ng-arrow-wrapper')).first();
  manageDrawingsListOptionWhenNoDrawings = browser.element(by.css('[data-test="manage-drawings-option"]'));
  manageDrawingsListOptionWhenDrawingsListNotEmpty = browser.element(by.css('[data-test="manage-physical-drawings-option"]'));
  allDrawingsInDropDownList = browser.element(by.tagName('ng-dropdown-panel')).all(by.css('div[class^="ng-option"]'));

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

  sizeDropDownList = element(by.id('main-content')).element(by.tagName('mep-add-takeoff')).element(by.css('[class^="ng-dropdown-panel ng-select ticksheetItemSelect grid-takeoff"]'));
  sizeDropDownListOptions = this.sizeDropDownList.all(by.css('[class^="ng-option"]'));
  itemDropDownListOption = element.all(by.css('.ng-dropdown-panel-items .ng-option'));

  newTakeoffItemQuantityInputBox = browser.element(by.id('tbNewTakeoffQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'));
  quantityInputBoxInTicksheetGrid = browser.element(by.id('tbQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'));

  //checkButtonToAcceptTakeoffItem = this.getGridCell(10, TicksheetGridColumns.DeleteRow).element(by.css('i[class^="fas fa-check"]'));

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
    } /*else if (gridCell === TicksheetGridColumns.DeleteRow && browser.params.login.region === "UK") {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(12);
    } else if (gridCell === TicksheetGridColumns.DeleteRow && browser.params.login.region === "US") {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(11);
    }*/
    else if (gridCell === TicksheetGridColumns.DeleteRow) {
      return this.getRowInTicksheetGrid(rowNumber).all(by.tagName('td')).get(11);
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
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickSearchAndCreateItemLink();
  }

  async getAllItemsInDropDownList(): Promise<string[]> {
    const addTakeoffPage = new AddTakeoffPage();
    return await addTakeoffPage.getAllItemsInDropDownList();
  }

  async clickItemSelectCell(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickItemSelectCell();
  }

  async clickMenuButton(): Promise<void> {
    await this.menuButton.click();
    await browserWaitUntilElementIsClickable(this.navigationMenu.summaryLink, 5000);
  }

  async isEstimateSetUpLinkDisplayed(): Promise<boolean> {
    await this.clickMenuButton();
    return await this.navigationMenu.estimateSetUpLink.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })

  }

  async clickEstimateSetUpLink(): Promise<void> {
    await this.navigationMenu.clickEstimateSetupLink();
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

  async clickCancelTakeoffButton(): Promise<void> {
    await this.cancelTakeoffButton.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 12000);
  }

  async clickTakeoffListSelectCell(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickTakeoffListSelectCell();
  }

  async selectTakeoffListItem(takeoffListItem: string): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.selectTakeoffListItem(takeoffListItem);
  }

  async selectItem(item: string): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.selectItem(item);
  }

  async selectExistingItem(itemName: string): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.selectExistingItem(itemName);
  }

  async selectSize(size: string): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.selectSize(size);
  }

  async updateSize(rowNumber: number, newSize: string): Promise<void> {
    await this.getGridCell(rowNumber, TicksheetGridColumns.Size).click();
    await this.selectSize(newSize);

    // await browser.wait(ExpectedConditions.or(
    //   // ExpectedConditions.elementToBeClickable(this.deleteTakeoffItemImage),
    //    //ExpectedConditions.elementToBeClickable(this.checkButtonToAcceptTakeoffItem)), 12000);

    // await this.checkButtonToAcceptTakeoffItem.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async enterQuantity(quantity: number): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.enterQuantity(quantity);
  }

  async clickStartTakeoffButton(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickStartTakeoffButton();
  }

  async clickCancelEditTakeoffButton(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickCancelEditTakeoffButton();
  }

  async clickEndTakeoffButton(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickEndTakeoffButton();
  }

  async clickNextSummaryButton(): Promise<void> {
    const pricedItemsPage = new PricedItemsPage();

    await this.nextSummaryButton.click();
    await browserWaitUntilElementIsClickable(pricedItemsPage.closeoutLink, 1200000);
  }

  async clickBackToEstimateButton(estimateName: string): Promise<void> {
    const menuPage = new NavigationMenuPage();
    await this.clickMenuButton();
    await menuPage.clickBackToEstimates(estimateName);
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

  async verifyAddedItemToTakeoffInGrid(rowFlag: number, dataArray) {
    const itemContent: ElementArrayFinder = this.itemGridRow.get(rowFlag).all(by.css('[role="gridcell"]'));
    switch (browser.params.login.region) {
      case 'UK':
        await expect(itemContent.get(0).getText()).toEqual(dataArray.searchKey);
        await expect(itemContent.get(1).getText()).toContain(dataArray.itemName);
        await expect(itemContent.get(2).getText()).toContain(dataArray.size);
        await expect(itemContent.get(3).getText()).toContain(dataArray.quanValidate);
        await expect(itemContent.get(4).getText()).toContain(dataArray.priceValidate);
        await expect(itemContent.get(5).getText()).toContain(dataArray.discountMultiplier);
        await expect(itemContent.get(6).getText()).toContain(dataArray.netPrice);
        await expect(itemContent.get(7).getText()).toContain(dataArray.pricePer);
        await expect(itemContent.get(8).getText()).toContain(dataArray.labourHrs);
        await expect(itemContent.get(9).getText()).toContain(dataArray.totalPrice);
        await expect(itemContent.get(10).getText()).toContain(dataArray.totalLabourHrs);
      break;
      case 'US':
        await expect(itemContent.get(0).getText()).toContain(dataArray.picklist);
        await expect(itemContent.get(1).getText()).toEqual(dataArray.searchKey);
        await expect(itemContent.get(2).getText()).toContain(dataArray.itemName);
        await expect(itemContent.get(3).getText()).toContain(dataArray.size);
        await expect(itemContent.get(4).getText()).toContain(dataArray.quanValidate);
        await expect(itemContent.get(5).getText()).toContain(dataArray.priceValidate);
        await expect(itemContent.get(6).getText()).toContain(dataArray.discountMultiplier);
        await expect(itemContent.get(7).getText()).toContain(dataArray.netPrice);
        await expect(itemContent.get(8).getText()).toContain(dataArray.pricePer);
        await expect(itemContent.get(9).getText()).toContain(dataArray.labourHrs);
        await expect(itemContent.get(10).getText()).toContain(dataArray.totalPrice);
        await expect(itemContent.get(11).getText()).toContain(dataArray.totalLabourHrs);
      break;
    }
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

  async openContentSearchPopUp(): Promise<void> {
    await openContentSearchPopUp();
  }

  async clickQuantityTab(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    await addTakeoffPage.clickQuantityTab();
  }
}

