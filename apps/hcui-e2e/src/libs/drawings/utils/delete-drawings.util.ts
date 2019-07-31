import { browser } from "protractor";
import { DrawingsPage } from "../pages/drawings.page";
import { browserWaitUntilVisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { DeleteDrawingPopUpPage } from "../pages/delete-drawing-pop-up.page";

const drawingsPage = new DrawingsPage();
const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

export async function deleteDrawing(rowNumber) {
    await browser.executeScript('window.scrollTo(0,100000);');
    await drawingsPage.getDeleteDrawingButtonElement(rowNumber).click();
    await browserWaitUntilVisibilityOf(deleteDrawingPopUpPage.deleteDrawingPopUp, 10000);
    await deleteDrawingPopUpPage.clickDeleteDrawing();
}

export async function deleteAllDrawings() {
    const numbeOfDrawings = await drawingsPage.getNumberOfDrawingsInTheList();
    const numberOfRows = numbeOfDrawings - 1;
    for (let i = numberOfRows; i >= 0; i--) {
        await deleteDrawing(i);
    }
}