import { TicksheetPage } from "../pages/ticksheet.page";

export async function uploadSize1HardCopperTubeTypeL955Solder(quantity: number): Promise<void> {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickStartTakeoffButton();
  await ticksheetPage.selectCopperTypeL955Solder();
  await ticksheetPage.selectTypeLHardCopperTubePE();

  await ticksheetPage.selectSize1();

  await ticksheetPage.enterQuantity(quantity);
}