import { TakeoffPage } from "../pages/takeoff.page";

export async function setDrawingScale(drawingNames: string[]): Promise<void> {
  const takeoffPage = new TakeoffPage();

  for (let i = 0; i <= drawingNames.length - 1; i++) {
    await takeoffPage.enterDrawingName(drawingNames[i]);
    await takeoffPage.clickSetScaleEditorIcon();
    await takeoffPage.selectLastScaleInSetScaleDropDownList();
    await takeoffPage.clickSetScaleButton();
  }

}