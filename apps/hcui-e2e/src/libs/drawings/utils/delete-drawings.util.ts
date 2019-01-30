import { browser } from "protractor";
import { DrawingsPage } from "../pages/drawings.page";
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { DeleteDrawingPopUpPage } from "../pages/delete-drawing-pop-up.page";
import { CreateEstimate } from "@hcworkspace/persist";

const drawingsPage = new DrawingsPage();
const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

export function deleteAndVerifyMultipleDrawingsOneByOne(): any {
    drawingsPage.getNumberOfDrawingsInTheList().then((numbeOfDrawings) => {
        const numberOfRows = numbeOfDrawings - 1;
        for (let i = numberOfRows; i >= 0; i--) {
            browser.executeScript('window.scrollTo(0,100000);').then(() => {
                drawingsPage.getDeleteDrawingButtonElement(i).click();
                browserWaitUntilVisibilityOf(deleteDrawingPopUpPage.deleteDrawingPopUp,10000);
                expect(deleteDrawingPopUpPage.deleteDrawingPopUp.isDisplayed());
                deleteDrawingPopUpPage.clickYesOnDeleteDrawingDialogue();
                expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(i);
            });
        }
    })
}

export function deleteDrawing(rowNumber): any {
    drawingsPage.clickDeleteDrawingButton(rowNumber);
    deleteDrawingPopUpPage.clickYesOnDeleteDrawingDialogue();
}