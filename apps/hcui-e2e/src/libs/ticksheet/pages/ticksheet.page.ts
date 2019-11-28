import { browser, by, Key, protractor, ElementArrayFinder, promise } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { PricedItemsPage } from '../../summary/pricedItems/pages/priced-items.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { ManageDrawingListPage } from './manageDrawingList.page';

export class TicksheetPage {
  menuButton = browser.element(by.id('verticalMenuOpen'));

  drawingSelectBox = browser.element(by.id('drawingSelect'));
  drawingSelectInputBox = this.drawingSelectBox.element(by.css('div[class^="ng-select-container"]')).element(by.css('div[class="ng-value-container"]')).element(by.css('div[class="ng-value"]'));
  drawingDropDown = browser.element(by.className('ng-arrow-wrapper'));
  manageDrawingsListOptionWhenNoDrawings = browser.element(by.css('[data-test="manage-drawings-option"]'));
  manageDrawingsListOptionWhenDrawingsListNotEmpty = browser.element(by.css('[data-test="manage-physical-drawings-option"]'));
  allDrawingsInDropDownList = browser.element(by.tagName('ng-dropdown-panel')).all(by.css('div[class^="ng-option"]'));
  estimateSetUpLink = browser.element(by.css('[data-test="estimate-setup-link"]'));

  //uploading takeoff item
  startTakeoffButton = browser.element(by.id('btnAddItem'));
  endTakeoffButton = browser.element(by.id('btnSaveData'));
  creareNewItem = browser.element(by.id('createNewItemDiv'));

  nextSummaryButton = browser.element(by.id('btnNavigateSummary'));
  backToEstimateButton = browser.element(by.css('div[class="vertical-menu-estimates"]')).element(by.css('a[href="/"]'));

  picklistDropDown = browser.element(by.id('groupedSystemsSelectBox'));
  picklistDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).all(by.css('[class^="dx-list-group"]')).first();
  picklistDropDownOptions = this.picklistDropDownList.all(by.css('[class^="dx-item dx-list-item"]'));

  itemsTable = browser.element(by.id('ticksheetGridView')).element(by.css('[class^="dx-datagrid-rowsview dx-datagrid-nowrap "]')).element(by.tagName('table')).element(by.tagName('tbody'));
  firstItemRowInTable = this.itemsTable.all(by.css('tr[class^="dx-row dx-data-row"]')).first();
  allColumnsInADataRow = this.firstItemRowInTable.all(by.tagName("td"));
  quantityColumnInDataRow = this.allColumnsInADataRow.get(3).element(by.css('[class^="quantity"]'));

  itemDescriptionDropDownPanel = browser.element(by.id('ticksheetGridView')).element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ticksheetItemSelect ng-select-bottom"]')).element(by.css('[class^="ng-dropdown-panel-items"]'));
  itemDescriptionDropDownList = browser.element(by.id('ticksheetGridView')).element(by.css('ng-dropdown-panel[class="ng-dropdown-panel ticksheetItemSelect ng-select-bottom"]')).element(by.css('[class^="ng-dropdown-panel-items"]')).all(by.tagName('div')).get(1);
  itemDescriptionOptions = this.itemDescriptionDropDownList.all(by.css('div[class^="ng-options"]'));
  itemDescriptionComboBox = this.allColumnsInADataRow.get(1).element(by.tagName('input'));
  itemDescriptionEnterItem = browser.element(by.css('[placeholder="Enter Item"][bindlabel="itemName"]'));
  itemDescriptionSearchAndCreateItem = browser.element(by.id('createNewItemDiv'));

  sizeDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).element(by.css('[class="dx-scrollview-content"]'));
  sizeDropDownListOptions = this.sizeDropDownList.all(by.css('[class^="dx-item dx-list-item"]'));

  quantityInputBox = browser.element(by.id('tbQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'))

  deleteTakeoffItemImage = this.allColumnsInADataRow.get(8).element(by.id('deleteTakeoffImage'));
  checkButtonToAcceptTakeoffItem = this.allColumnsInADataRow.get(8).element(by.css('i[class^="fas fa-check"]'));

  getAllColumnsInADataRow(): ElementArrayFinder { return this.firstItemRowInTable.all(by.tagName("td"))  }

  async clickMenuButton(){
    await this.menuButton.click();
    await browserWaitUntilElementIsClickable(this.estimateSetUpLink,120000);
  }

  async isEstimateSetUpLinkDisplayed(){
    await this.clickMenuButton();
    return await this.estimateSetUpLink.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
    
 }

  async clickEstimateSetUpLink(){
     await this.estimateSetUpLink.click();

  }

  async getTextInDrawingSelectComboBox(): Promise<string> {
    const defaultDrawing = await this.drawingSelectInputBox.getText();
    return defaultDrawing;
  }

  async deleteTakeoffItem(): Promise<void> {
    await this.deleteTakeoffItemImage.click();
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
    await this.picklistDropDown.click();
    await browserWaitUntilVisibilityOf(this.picklistDropDownList, 120000);
    const requiredPickListItem = await this.picklistDropDownOptions.filter(async (picklistItem) => {
      const picklistItemText = await picklistItem.getText();
      return picklistItemText === picklistItemName;
    }).first();
    await requiredPickListItem.click();
  }

  async isItemDescriptionComboBoxDisplayed(): Promise<boolean> {
    return await this.itemDescriptionComboBox.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async selectItemDescription(itemDescription: string): Promise<void> {
    await this.allColumnsInADataRow.get(1).click();
    await this.itemDescriptionDropDownList.click();
    const itemDescriptionComboBoxDisplayed = await this.isItemDescriptionComboBoxDisplayed();
    if(itemDescriptionComboBoxDisplayed === false){
      await this.allColumnsInADataRow.get(1).click();
    }
    await this.itemDescriptionComboBox.clear();
    await this.itemDescriptionComboBox.sendKeys(itemDescription);
    await this.itemDescriptionComboBox.sendKeys(protractor.Key.ENTER);
  }

  async isSizeDropDownListDisplayed(): Promise<boolean> {
    return await this.sizeDropDownList.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async selectSize(size): Promise<void> {
    await this.allColumnsInADataRow.get(2).click();
    const sizeDropDownListDisplayed = await this.isSizeDropDownListDisplayed();
    if(sizeDropDownListDisplayed === false ){
      await this.allColumnsInADataRow.get(2).click();
    }
    const requiredSize = await this.sizeDropDownListOptions.filter(async (sizeOption) => {
      const sizeText = await sizeOption.getText();
      return sizeText === size;
    }).first();
    await requiredSize.click();
    await browserWaitUntilElementIsClickable(this.deleteTakeoffItemImage, 120000);
  }

  async enterQuantity(quantity: number): Promise<void> {
    await this.allColumnsInADataRow.get(3).click();
    await this.quantityInputBox.click();
    await this.quantityInputBox.clear();
    await this.quantityInputBox.sendKeys(quantity);
    await this.checkButtonToAcceptTakeoffItem.click();
    await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
  }

  async clickStartTakeoffButton(): Promise<void> {
    await this.startTakeoffButton.click();
    await browserWaitUntilVisibilityOf(this.picklistDropDown, 120000);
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

  async clickDrawingDropDown(): Promise<void>  {
    await this.drawingDropDown.click();
  }

  async isManageDrawingsListOptionDisplayed(): Promise<boolean>  {
    return await this.manageDrawingsListOptionWhenNoDrawings.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async clickManageDrawingsListOption(): Promise<void>  {
    const manageDrawingsListPage = new ManageDrawingListPage();

    const manageDrawingsListOptionDisplayed = await this.isManageDrawingsListOptionDisplayed();
    if(manageDrawingsListOptionDisplayed === true){
      await this.manageDrawingsListOptionWhenNoDrawings.click();
    }else{
      await this.manageDrawingsListOptionWhenDrawingsListNotEmpty.click();
    }
    
    await browserWaitUntilVisibilityOf(manageDrawingsListPage.savePhysicalDrawingButton, 12000);
  }

  async selectPhysicalDrawing(drawingName: string): Promise<void> {
    await this.clickDrawingDropDown();
    const requiredDrawing = await this.allDrawingsInDropDownList.filter(async (drawing) => {
      const drawingNameInList = await drawing.getText();
      return drawingNameInList === drawingName;
    }).first();
    await requiredDrawing.click();
  }

  async getAllPhysicalDrawingsInDropDownList(): Promise<string[]> {
    const physicalDrawings: string[] = [];
    await this.clickDrawingDropDown();
    const noOfDrawings = await this.allDrawingsInDropDownList.count();
    for(let i=0; i<=noOfDrawings-1; i++){
      const drawingName = await this.allDrawingsInDropDownList.get(i).getText();
      physicalDrawings.push(drawingName);
    }
    return physicalDrawings;
  }
}

