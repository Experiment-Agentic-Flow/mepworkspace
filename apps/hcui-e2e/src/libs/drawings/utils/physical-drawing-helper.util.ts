import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { protractor } from "protractor/built/ptor";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { ManageDrawingListPage } from "../../ticksheet/pages/manageDrawingList.page";
import { by } from "protractor";

export async function openManageDrawingsDialogue(): Promise<void>  {
  const ticksheetPage = new TicksheetPage();

  await ticksheetPage.clickDrawingDropDown();
  await ticksheetPage.clickManageDrawingsListOption();
}

export async function addPhysicalDrawings(...drawingNames): Promise<void> {
  const ticksheetPage = new TicksheetPage();
  const manageDrawingListPage = new ManageDrawingListPage();

  await this.openManageDrawingsDialogue();

  for (let drawingNameIndex = 0; drawingNameIndex <= drawingNames.length - 1; drawingNameIndex++) {
    await manageDrawingListPage.clickAddDrawing();
    await manageDrawingListPage.enterDrawingName(drawingNames[drawingNameIndex] + protractor.Key.ENTER);
  }

  await manageDrawingListPage.clickSaveButton();
  await browserWaitUntilElementIsClickable(ticksheetPage.drawingDropDown, 120000);
}

export async function selectPhysicalDrawingInGrid(drawing: string): Promise<void> {
  const manageDrawingListPage = new ManageDrawingListPage();

  const requiredDrawing = await manageDrawingListPage.allDrawings.filter(async (drawings) => {
    const drawingName = await drawings.getText();
    return drawingName === drawing;
  }).first();

  await requiredDrawing.click();
}

export async function renamePhysicalDrawingTo(drawingName): Promise<void> {
  const ticksheetPage = new TicksheetPage();
  const manageDrawingListPage = new ManageDrawingListPage();

  await manageDrawingListPage.enterDrawingName(drawingName + protractor.Key.ENTER);

  await manageDrawingListPage.clickSaveButton();
  await browserWaitUntilElementIsClickable(ticksheetPage.drawingDropDown, 120000);
}