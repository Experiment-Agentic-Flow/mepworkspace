import { browser } from 'protractor';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { SystemsPage } from '../../systems/pages/systems.page';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';
import { addSystems } from "../../../../src/libs/systems/utils/add-system-helper.util";
import { SearchPage } from '../pages/search.page';
import { searchData } from "../../../../test-data/search-data/search-data";
import { CreateNewItemPopUpPage } from '../../takeoff-ticksheet/pages/createNewItemPopUp.page';
import { SearchAndCreateNewItemPopUpPage } from '../../takeoff-ticksheet/pages/searchAndCreateNewItemPopUp.page';

const systemsPage = new SystemsPage();
const takeoffPage = new TakeoffPage();
const ticksheetPage = new TicksheetPage();
const searchPage = new SearchPage();
const createNewItemPopUpPage = new CreateNewItemPopUpPage();
const searchAndCreateNewItemPopUp = new SearchAndCreateNewItemPopUpPage();

// This method is to Open Search Window after selecting Picklist
export async function openSearchWindow(): Promise<void> {
  await takeoffPage.hasPageLoaded();
  await ticksheetPage.clickStartTakeoffButton();
  await searchPage.openSearchWindowAfterSelectingPicklist(searchData.searchInputData.picklistitem);
  await searchPage.hasPageLoaded();
}

// This is a temporary Swiss method is to Open Search Window after selecting Picklist, we can make a common method after complete implementation
export async function openSwissSearchWindow(): Promise<void> {
  await takeoffPage.hasPageLoaded();
  await ticksheetPage.clickStartTakeoffButton();
  await searchPage.openSearchWindowAfterSelectingPicklist(searchData.searchInputData.swissPicklistitem);
  await searchPage.hasPageLoaded();
}

// This method is to select mentioned System and navigate to Takeoff
export async function addSystemAndNavigateToTakeOff(systems:string[]): Promise<void> {
  await addSystems(systems);
  await systemsPage.clickBeginTakeoffButton();
  await takeoffPage.hasPageLoaded();
}

export async function addItemsToPicklist(pickListContent: string[],itemsContent: string[],itemSizeContent: string[],itemQuanContent: number[]):Promise<void> {
  for(let i=0;i<pickListContent.length;i++){
    await ticksheetPage.clickStartTakeoffButton();
    await searchPage.openSearchWindowAfterSelectingPicklist(pickListContent[i]);
    await searchPage.addItemToPicklist(itemsContent[i]);
    await ticksheetPage.selectSize(itemSizeContent[i]);
    await ticksheetPage.enterQuantity(itemQuanContent[i]);
  }
}

export async function createNewCustomItem(dataArray):Promise<void>{
  await searchPage.clickCreateNewItemButton();
  await createNewItemPopUpPage.enterItemName(dataArray.itemName);
  if(dataArray.sizeOne !== "")
  {
    await createNewItemPopUpPage.enterSizeOneValue(dataArray.sizeOne);
    browser.sleep(2000);
    await createNewItemPopUpPage.enterSizeTwoValue(dataArray.sizeTwo);
    browser.sleep(2000);
    await createNewItemPopUpPage.enterSizeThreeValue(dataArray.sizeThree);
  }
  await createNewItemPopUpPage.enterPrice(dataArray.price);
  await createNewItemPopUpPage.enterLabour(dataArray.labour);
  await createNewItemPopUpPage.clickItemIsLengthBasedCB(dataArray.lengthBased);
  await createNewItemPopUpPage.clickCreateNewButton();
  await searchPage.hasItemLoadedToPicklist();
}

export async function addCustomItemToTakeoff(dataArray):Promise<void>{
  browser.sleep(5000);
  if(dataArray.size !== "")
  {
    await ticksheetPage.selectSize(dataArray.size);
  }
  await ticksheetPage.enterQuantity(dataArray.quantity);
}

export async function addLuckinsItemToTakeoff(pickListContent: string[],itemsContent: string[],itemSizeContent: string[],itemQuanContent: number[]):Promise<void>{
    for(let i=0;i<pickListContent.length;i++){
    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.selectTakeoffListItem(pickListContent[i]);
    await ticksheetPage.selectExistingItem(itemsContent[i]);
    await ticksheetPage.selectSize(itemSizeContent[i]);
    await ticksheetPage.enterQuantity(itemQuanContent[i]);
    }
}

export async function addExistingCustomItemToTakeoff(dataArray):Promise<void>{
  await ticksheetPage.clickStartTakeoffButton();
  await ticksheetPage.selectTakeoffListItem(dataArray.picklistitem);
  await ticksheetPage.selectExistingItem(dataArray.itemName);
  await ticksheetPage.selectSize(dataArray.size);
  await ticksheetPage.enterQuantity(dataArray.quantity);
}