import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf } from '../../../common_e2e_files/utils/browser-wait-helper.util';

export class DeleteDrawingPopUpPage {
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
    noButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'No'));

    clickYesOnDeleteDrawingDialogue() {
        this.deleteDrawingPopUp.click();
        browser.actions().mouseMove(this.yesButtonOnDeleteDrawingDialogue).perform();
        this.yesButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    clickNoOnDeleteDrawingDialogue() {
        this.deleteDrawingPopUp.click();
        this.noButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }  
}