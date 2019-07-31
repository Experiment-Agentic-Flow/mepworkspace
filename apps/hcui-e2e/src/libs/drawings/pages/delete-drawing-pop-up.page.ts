import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class DeleteDrawingPopUpPage {
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    deleteDrawingButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Delete drawing'));
    cancelButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Cancel'));

    async clickDeleteDrawing() {
        await this.deleteDrawingPopUp.click();
        await browser.actions().mouseMove(this.deleteDrawingButtonOnDeleteDrawingDialogue).perform();
        await this.deleteDrawingButtonOnDeleteDrawingDialogue.click();
        await browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    async clickCancelOnDeleteDrawingDialogue() {
        await this.deleteDrawingPopUp.click();
        await this.cancelButtonOnDeleteDrawingDialogue.click();
        await browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }  
}