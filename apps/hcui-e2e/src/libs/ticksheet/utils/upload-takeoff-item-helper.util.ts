import { TicksheetPage } from "../pages/ticksheet.page";

export async function uploadTakeoffItem(picklistItem: string, itemDescription: string, size: string, quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();

  await ticksheetPage.selectPicklistItem(picklistItem);

  await ticksheetPage.selectItemDescription(itemDescription);

  await ticksheetPage.selectSize(size);

  await ticksheetPage.enterQuantity(quantity);
}