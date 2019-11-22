import { browser, by } from "protractor";
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';

export class SearchPage {
searchTextBox = browser.element(by.id('searchForm')).element(by.css('.dx-texteditor-input'));
searchButton = browser.element(by.id('btnSearchItemDB'));
clearButton = browser.element(by.id('btnClearSearchItemDB'));
cancelButton = browser.element(by.id('btnComplete'));
createNewItemButton = browser.element(by.id('btnCreateItem'));
useSelectedItemButton = browser.element(by.id('btnSelectItem'));
imperialItemCheckbox = browser.element(by.css('.dx-checkbox-icon'));

async hasPageLoaded() {
  const ec = browser.ExpectedConditions;
  await <any>browser.wait(ec.presenceOf(this.createNewItemButton),12000);
}

async isImperialItemDisplayed() {
  return await this.imperialItemCheckbox.isDisplayed().then(() => {
      return true;
  }, () => {
      return false;
  })
}

async openSearchWindowBeforeSelectingPicklist(){
  const ticksheetPage = new TicksheetPage();
  await ticksheetPage.itemDescriptionEnterItem.click();
  await ticksheetPage.itemDescriptionSearchAndCreateItem.click();
}

async openSearchWindowAfterSelectingPicklist(picklistItemName: string){
  const ticksheetPage = new TicksheetPage();
  await ticksheetPage.selectPicklistItem(picklistItemName);
  await ticksheetPage.itemDescriptionEnterItem.click();
  await ticksheetPage.itemDescriptionSearchAndCreateItem.click();
}

}