import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class DeleteDrawingPopUpPage {
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    deleteDrawingButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Delete drawing'));
    cancelButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Cancel'));

    clickDeleteDrawingOnDeleteDrawingDialogue() {
        this.deleteDrawingPopUp.click();
        browser.actions().mouseMove(this.deleteDrawingButtonOnDeleteDrawingDialogue).perform();
        this.deleteDrawingButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    clickCancelOnDeleteDrawingDialogue() {
        this.deleteDrawingPopUp.click();
        this.cancelButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }  
}