import { TicksheetPage } from "../pages/ticksheet.page";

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

export async function addMultipleTakeoffItems(takeoffItems: TakeoffItems[]): Promise<void> {
  for(let i=0; i<=takeoffItems.length-1; i++){
    await addTakeoffItem(takeoffItems[i].takeoffListItem, takeoffItems[i].itemDescription, takeoffItems[i].size, takeoffItems[i].quantity);
  }
}
