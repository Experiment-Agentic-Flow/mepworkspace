import { TakeoffPage } from "../pages/takeoff.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";

export async function setDrawingScale(drawingNames: string[]): Promise<void> {
  const takeoffPage = new TakeoffPage();
  await  browserWaitUntilElementIsClickable(takeoffPage.setScaleButton,120000);

  for (let i = 0; i <= drawingNames.length - 1; i++) {
    await takeoffPage.enterDrawingName(drawingNames[i]);
    await takeoffPage.clickSetScaleEditorIcon();
    await takeoffPage.selectLastScaleInSetScaleDropDownList();
    await takeoffPage.clickSetScaleButton();
  }

}