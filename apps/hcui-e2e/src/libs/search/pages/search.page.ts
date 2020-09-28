import { browser, by } from "protractor";
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';
import { SummaryPage } from '../../summary/pages/summary.page';
import { searchData } from "../../../../test-data/search-data/search-data";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../libs/common/utils/navigation-helper.util";
import { CreateNewItemPopUpPage } from "../../takeoff-ticksheet/pages/createNewItemPopUp.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";

export class SearchPage {
  searchTextBox = browser.element(by.id('searchForm')).element(by.css('.dx-texteditor-input'));
  searchButton = browser.element(by.id('btnSearchItemDB'));
  clearButton = browser.element(by.id('btnClearSearchItemDB'));
  cancelButton = browser.element(by.id('btnComplete'));
  createNewItemButton = browser.element(by.id('btnCreateItem'));
  useSelectedItemButton = browser.element(by.id('btnSelectItem'));
  imperialItemCheckbox = browser.element(by.css('.dx-checkbox-icon'));
  itemDetailsPane = browser.element(by.css('mep-item-details .dx-item.dx-box-item'));
  itemGridHeaderColumn = browser.element(by.css('#bdGridView .dx-row.dx-column-lines.dx-header-row'));
  itemGridHeaderColumn1 = browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(0);
  itemGridHeaderColumn2 = browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(1);
  itemGridHeaderColumn3 = browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(2);
  itemGridHeaderColumn4 = browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(3);
  itemGridHeaderColumn5 = browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(4);
  itemGridHeaderColumn6 = browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(5);
  busySpinner = browser.element(by.css('mep-data-grid [data-test="mep-busy-spinner"]'));
  mepbusySpinner = browser.element(by.css('mep-takeoff-ticksheet [_ngcontent-ggu-c11=""][data-test="mep-busy-spinner"]'));
  itemResultsDataGrid = browser.element(by.css('#bdGridView .dx-datagrid-rowsview'));
  pagination = browser.element(by.css('.dx-datagrid-pager .dx-pages'));
  itemResultDetailsContent = browser.element.all(by.css('mep-item-details div[_ngcontent-xsy-c33] strong[_ngcontent-xsy-c33]')).get(3);
  defaultTextMessages = browser.element(by.css('#bdGridView span.dx-datagrid-nodata'));
  firstItemInResultGrid = browser.element(by.css('#bdGridView [aria-rowindex="1"]'));

  async clickCreateNewItemButton(): Promise<void> {
    const createNewItemPopUpPage = new CreateNewItemPopUpPage();

    await this.createNewItemButton.click();
    await browserWaitUntilElementIsClickable(createNewItemPopUpPage.createNewItemButton, 120000);
  }

  async hasPageLoaded() {
    const ec = browser.ExpectedConditions;
    await <any>browser.wait(ec.presenceOf(this.createNewItemButton), 12000);
  }

  async hasResultsDataGridLoaded() {
    const ec = browser.ExpectedConditions;
    await <any>browser.wait(ec.presenceOf(this.firstItemInResultGrid), 30000);
    if (this.defaultTextMessages.isPresent()) {
      const message = this.defaultTextMessages.getText();
      if (await message === searchData.defaultTextMessages.errorOccurredText) {
        await this.searchButton.click();
        await <any>browser.wait(ec.presenceOf(this.firstItemInResultGrid), 30000);
      }
      else if (await message === searchData.defaultTextMessages.noResultsText) {
        await this.clearButton.click();
      }
    }
  }

  async hasDataDetailsPaneLoaded() {
    const ec = browser.ExpectedConditions;
    await <any>browser.wait(ec.presenceOf(this.itemResultDetailsContent), 30000);
  }

  async hasItemLoadedToPicklist() {
    const ec = browser.ExpectedConditions;
    await <any>browser.wait(ec.stalenessOf(this.mepbusySpinner), 5000);
  }

  async isImperialItemDisplayed() {
    return await this.imperialItemCheckbox.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isItemDetailDisplayed() {
    return await this.itemDetailsPane.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isButtonEnabled(elementIdentifier: any) {
    return await elementIdentifier.isEnabled().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isUseSelectedItemButtonDisabled() {
    const attributeValue = await this.useSelectedItemButton.getAttribute('aria-disabled');
    return attributeValue;
  }

  async openSearchWindowBeforeSelectingPicklist() {
    const ticksheetPage = new TicksheetPage();
    await ticksheetPage.itemDescriptionEnterItem.click();
    await ticksheetPage.itemDescriptionSearchAndCreateItem.click();
  }



  async openSearchWindowAfterSelectingPicklist(takeoffListItem: string) {
    const ticksheetPage = new TicksheetPage();
    await ticksheetPage.selectTakeoffListItem(takeoffListItem);
    await ticksheetPage.itemDescriptionEnterItem.click();
    await ticksheetPage.itemDescriptionSearchAndCreateItem.click();
  }

  async searchForAnItem(searchContent: string) {
    await this.hasPageLoaded();
    await this.searchTextBox.click();
    await this.searchTextBox.clear();
    await this.searchTextBox.sendKeys(searchContent);
    await this.searchButton.click();
    await this.hasResultsDataGridLoaded();
  }

  async selectFirstItemFromGrid() {
    await this.hasResultsDataGridLoaded();
    await this.firstItemInResultGrid.click();
  }

  async addItemToPicklist(searchContent: string) {
    await this.searchForAnItem(searchContent);
    await this.selectFirstItemFromGrid();
    await this.useSelectedItemButton.click();
    await this.hasItemLoadedToPicklist();
  }

  async verifyItemInPicklist() {
    const ticksheetPage = new TicksheetPage();
    await ticksheetPage.clickStartTakeoffButton();
    //await ticksheetPage.selectTakeoffListItem(searchData.searchInputData.picklistitem);
    await browser.sleep(3000);
    return await ticksheetPage.itemDescriptionDropDownList.click().then(() => {
      return false;
    }, () => {
      return true;
    })
  }

  async addSearchedItemToTakeoff() {
    const ticksheetPage = new TicksheetPage();
    await navigateToSummaryPage();
    await navigateToTicksheetPage();
    await ticksheetPage.clickStartTakeoffButton();
    //await ticksheetPage.selectTakeoffListItem(searchData.searchInputData.picklistitem);
    await ticksheetPage.selectItem(searchData.searchInputData.bendDescription);
    await ticksheetPage.enterQuantity(searchData.searchInputData.quantity);
    await ticksheetPage.nextSummaryButton.click();
  }

  async verifyMaterialPrice() {
    const summaryPage = new SummaryPage();
    const actualSummaryMaterail = summaryPage.getSummaryMaterial();
    if (await actualSummaryMaterail === searchData.searchInputData.expectedSummaryMaterial) {
      return true;
    }
    else {
      return false;
    }
  }

  async clearSearchResults() {
    await this.hasResultsDataGridLoaded();
    await this.clearButton.click();
    return await this.defaultTextMessages.isPresent().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async closeSearchWindow() {
    const ticksheetPage = new TicksheetPage();
    await this.clearButton.click();
    await this.cancelButton.click();
    return await ticksheetPage.startTakeoffButton.isPresent().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async verifyColumnHeaders(userType: string) {
    let endLimit = 0;
    let expectedColumnHeaders:string[]; 
    let actualColumnHeaders:string[];
    if (userType = "UK") {
      const expectedUKColumnHeaders = [searchData.columnHeaders.ukLuckinsHeaders.catalogueNumber,
        searchData.columnHeaders.ukLuckinsHeaders.description,
        searchData.columnHeaders.ukLuckinsHeaders.size,
        searchData.columnHeaders.ukLuckinsHeaders.finish,
        searchData.columnHeaders.ukLuckinsHeaders.price,
        searchData.columnHeaders.ukLuckinsHeaders.per];
        const actualUKColumnHeaders = [await this.itemGridHeaderColumn1.getText(),
        await this.itemGridHeaderColumn2.getText(),
        await this.itemGridHeaderColumn3.getText(),
        await this.itemGridHeaderColumn4.getText(),
        await this.itemGridHeaderColumn5.getText(),
        await this.itemGridHeaderColumn6.getText()];
      endLimit = expectedUKColumnHeaders.length;
      expectedColumnHeaders = expectedUKColumnHeaders;
      actualColumnHeaders = actualUKColumnHeaders;
    }
    else if (userType = "US") {
      const expectedUSColumnHeaders = [searchData.columnHeaders.usBuildingDataHeaders.image,
        searchData.columnHeaders.usBuildingDataHeaders.itemDescription,
        searchData.columnHeaders.usBuildingDataHeaders.material,
        searchData.columnHeaders.usBuildingDataHeaders.installMethod,
        searchData.columnHeaders.usBuildingDataHeaders.productLine,
        searchData.columnHeaders.usBuildingDataHeaders.itemType,
        searchData.columnHeaders.usBuildingDataHeaders.manufacturer,
        searchData.columnHeaders.usBuildingDataHeaders.units];
        const actualUSColumnHeaders = [await this.itemGridHeaderColumn1.getText(),
        await this.itemGridHeaderColumn2.getText(),
        await this.itemGridHeaderColumn3.getText(),
        await this.itemGridHeaderColumn4.getText(),
        await this.itemGridHeaderColumn5.getText(),
        await this.itemGridHeaderColumn6.getText(),
        await browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(6).getText(),
        await browser.element.all(by.css('#bdGridView .dx-cell-focus-disabled.dx-datagrid-drag-action')).get(7).getText()];
      endLimit = expectedUSColumnHeaders.length;
      expectedColumnHeaders = expectedUSColumnHeaders;
      actualColumnHeaders = actualUSColumnHeaders;
    }
    let flag = false;
    for (let i = 0; i <= endLimit-1; i++) 
    {
      if (expectedColumnHeaders[i] === actualColumnHeaders[i]) {
        flag = true;
      }
      else {
        flag = false;
      }
    }
    return flag;
  }
}