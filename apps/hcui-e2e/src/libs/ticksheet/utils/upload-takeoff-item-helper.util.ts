import { TicksheetPage } from "../pages/ticksheet.page";
import { SearchAndCreateNewItemPopUpPage } from "../../takeoff-ticksheet/searchAndCreateNewItemPopUp.page";
import { CreateNewItemPopUpPage } from "../../takeoff-ticksheet/createNewItemPopUp.page";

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

export async function addCustomItem(itemName: string, price: string, labour: string): Promise<void> {
  const ticksheetPage = new TicksheetPage();
  const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();

  await ticksheetPage.clickSearchAndCreateItemLink();
  await searchAndCreateNewItemPopUpPage.clickCreateNewItemButton();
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
