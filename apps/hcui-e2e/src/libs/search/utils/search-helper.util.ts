import { browser } from 'protractor';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';
import { searchAndAddTakeoffItem } from '../../takeoff-ticksheet/content-search/utils/content-search.util';

const ticksheetPage = new TicksheetPage();

// This method is to Open Search Window after selecting Picklist
// export async function openSearchWindow(): Promise<void> {
//   await takeoffPage.hasPageLoaded();
//   await ticksheetPage.clickStartTakeoffButton();
//   //await searchPage.openSearchWindowBeforeSelectingPicklist();
//   //await searchPage.hasPageLoaded();
//   await openContentSearchPopUp();
// }

export async function addItemsToPicklist(itemsContent: string[],itemSizeContent: string[],itemQuanContent: number[]):Promise<void> {
  for(let i=0;i<itemsContent.length;i++){
    // await this.openSearchWindow();
    // await searchPage.addItemToPicklist(itemsContent[i]);
    await searchAndAddTakeoffItem(itemsContent[i], 1);
    await ticksheetPage.selectSize(itemSizeContent[i]);
    await ticksheetPage.enterQuantity(itemQuanContent[i]);
  }
  await browser.sleep(1000);
}

// export async function createNewCustomItem(dataArray):Promise<void>{
//   await searchPage.clickCreateNewItemButton();
//   await createNewItemPopUpPage.enterItemName(dataArray.itemName);
//   if(dataArray.sizeOne !== "")
//   {
//     await createNewItemPopUpPage.enterSizeOneValue(dataArray.sizeOne);
//     browser.sleep(2000);
//     await createNewItemPopUpPage.enterSizeTwoValue(dataArray.sizeTwo);
//     browser.sleep(2000);
//     await createNewItemPopUpPage.enterSizeThreeValue(dataArray.sizeThree);
//   }
//   await createNewItemPopUpPage.enterPrice(dataArray.price);
//   await createNewItemPopUpPage.enterLabour(dataArray.labour);
//   await createNewItemPopUpPage.clickItemIsLengthBasedCB(dataArray.lengthBased);
//   await createNewItemPopUpPage.clickCreateNewButton();
//   await searchPage.hasItemLoadedToPicklist();
// }

export async function addCustomItemToTakeoff(dataArray):Promise<void>{
  browser.sleep(5000);
  if(dataArray.size !== "")
  {
    await ticksheetPage.selectSize(dataArray.size);
  }
  await ticksheetPage.enterQuantity(dataArray.quantity);
}

export async function addLuckinsItemToTakeoff(itemsContent: string[],itemSizeContent: string[],itemQuanContent: number[]):Promise<void>{
    for(let i=0;i<itemsContent.length;i++){
    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.selectExistingItem(itemsContent[i]);
    await ticksheetPage.selectSize(itemSizeContent[i]);
    await ticksheetPage.enterQuantity(itemQuanContent[i]);
    }
}

export async function addExistingCustomItemToTakeoff(dataArray):Promise<void>{
  await ticksheetPage.clickStartTakeoffButton();
  await ticksheetPage.selectExistingItem(dataArray.itemName);
  await ticksheetPage.selectSize(dataArray.size);
  await ticksheetPage.enterQuantity(dataArray.quantity);
}