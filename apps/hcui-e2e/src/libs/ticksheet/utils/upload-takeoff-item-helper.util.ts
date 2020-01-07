import { TicksheetPage } from "../pages/ticksheet.page";
import { browser } from "protractor";

export async function addTakeoffItem(picklistItem: string, itemDescription: string, size: string, quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();

  await ticksheetPage.selectPicklistItem(picklistItem);

  await browser.sleep(2000)

  await ticksheetPage.selectItemDescription(itemDescription);

  await ticksheetPage.selectSize(size);

  await ticksheetPage.enterQuantity(quantity);
}

export async function addMoreTakeoffItems(picklistItem: string, itemDescription: string, size: string, quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();

  await ticksheetPage.selectPicklistItemInTicksheetGrid(picklistItem);

  await ticksheetPage.selectItemDescription(itemDescription);

  await ticksheetPage.selectSize(size);

  await ticksheetPage.enterQuantity(quantity);
}