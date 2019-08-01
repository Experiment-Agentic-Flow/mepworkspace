import { browser } from "protractor";
import { DrawingsPage } from "../pages/drawings.page";
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { DeleteDrawingPopUpPage } from "../pages/delete-drawing-pop-up.page";
import { CreateEstimate } from "@hcworkspace/persist";

const drawingsPage = new DrawingsPage();
const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

export async function deleteDrawing(rowNumber) {
    await browser.executeScript('window.scrollTo(0,100000);')
    await drawingsPage.getDeleteDrawingButtonElement(rowNumber).click();
    await browserWaitUntilVisibilityOf(deleteDrawingPopUpPage.deleteDrawingPopUp,10000);
    await deleteDrawingPopUpPage.clickDeleteDrawing();
}

export async function deleteAllDrawings() {
    const drawingCount = await drawingsPage.getNumberOfDrawingsInTheList() -1;
    for (let i = drawingCount; i >= 0; i--) {
        await deleteDrawing(i);
    }
}