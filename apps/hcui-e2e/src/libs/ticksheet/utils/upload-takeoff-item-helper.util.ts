import { TicksheetPage } from "../pages/ticksheet.page";
import { CreateNewItemPopUpPage } from "../../takeoff-ticksheet/pages/createNewItemPopUp.page";
import { SearchPage } from "../../search/pages/search.page";

export class TakeoffItems {
  takeoffListItem: string; 
  itemDescription: string; 
  size: string; 
  quantity: number
}

export async function addTakeoffItem(takeoffListItem: string, itemDescription: string, size: string, quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();

  await ticksheetPage.selectTakeoffListItem(takeoffListItem);

  await ticksheetPage.selectItem(itemDescription);

  await ticksheetPage.selectSize(size);

  await ticksheetPage.enterQuantity(quantity);
}

export async function addTakeoffItemWithoutSize(takeoffListItem: string, itemDescription: string, quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();

  await ticksheetPage.selectTakeoffListItem(takeoffListItem);

  await ticksheetPage.selectItem(itemDescription);

  await ticksheetPage.enterQuantity(quantity);
}

export async function addCustomItem(itemName: string, price: string, labour: string): Promise<void> {
  const ticksheetPage = new TicksheetPage();
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const searchPage = new SearchPage();

  await ticksheetPage.clickSearchAndCreateItemLink();
  await searchPage.clickCreateNewItemButton();
  await createNewItemPopUpPage.enterItemName(itemName);
  await createNewItemPopUpPage.enterPrice(price);
  await createNewItemPopUpPage.enterLabour(labour);
  await createNewItemPopUpPage.clickCreateNewButton();
}

export async function createAndAddTakeoffItem(takeoffListItem: string, itemName: string, size1: string, price: string, labour: string, quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();

  await ticksheetPage.selectTakeoffListItem(takeoffListItem);

  await addCustomItem(itemName, price, labour);

  await ticksheetPage.selectItem(itemName);

  await ticksheetPage.selectSize(size1);

  await ticksheetPage.enterQuantity(quantity);
}

export async function addMultipleTakeoffItems(takeoffItems: TakeoffItems[]): Promise<void> {
  for(let i=0; i<=takeoffItems.length-1; i++){
    await addTakeoffItem(takeoffItems[i].takeoffListItem, takeoffItems[i].itemDescription, takeoffItems[i].size, takeoffItems[i].quantity);
  }
}
