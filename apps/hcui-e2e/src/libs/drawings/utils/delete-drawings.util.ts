import { browserWaitUntilVisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { browser } from "protractor";
import { DrawingsPage } from "../pages/drawings.page";

export function deleteAndVerifyMultipleDrawingsOneByOne() : any {
    const drawingsPage = new DrawingsPage();
    drawingsPage.getNumberOfDrawingsInTheList().then((numbeOfDrawings) => {
        const numberOfRows = numbeOfDrawings - 1;
        for (let i = numberOfRows; i >= 0; i--) {
            browser.executeScript('window.scrollTo(0,100000);').then(() => {
                drawingsPage.getDeleteDrawingButtonElement(i).click();
                browserWaitUntilVisibilityOf(drawingsPage.deleteDrawingPopUp,10000);
                expect(drawingsPage.deleteDrawingPopUp.isDisplayed());
                drawingsPage.clickYesOnDeleteDrawingDialogue();
                expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(i);
            });
        }
    })
}

export function deleteDrawing(rowNumber) : any {
    const drawingsPage = new DrawingsPage();
    drawingsPage.clickDeleteDrawingButton(rowNumber);
    drawingsPage.clickYesOnDeleteDrawingDialogue();
}