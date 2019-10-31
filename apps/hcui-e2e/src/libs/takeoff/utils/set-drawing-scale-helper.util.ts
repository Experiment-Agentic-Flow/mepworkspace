import { TakeoffPage } from "../pages/takeoff.page";

export async function setDrawingScale(): Promise<void> {
  const takeoffPage = new TakeoffPage();

  await takeoffPage.clickSetScaleEditorIcon();
  await takeoffPage.selectLastScaleInSetScaleDropDownList();
  await takeoffPage.clickSetScaleButton();
}