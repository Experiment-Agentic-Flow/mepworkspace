import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class RemoveDrawingPopUpPage {
    removeDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    removeDrawingPopUpTitle = this.removeDrawingPopUp.element(by.className('dx-item dx-toolbar-item dx-toolbar-label'));
    removeDrawingPopUpMessage = this.removeDrawingPopUp.element(by.className('dx-dialog-message'));
    okButtonOnRemoveDrawingDialogue = this.removeDrawingPopUp.element(by.css('[class^="dx-button dx-button-normal"]'));

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.removeDrawingPopUp, 10000);
    }
    
    async isRemoveDrawingsDialogueDisplayed() {
        await this.removeDrawingPopUp.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }      

    async getRemoveDrawingPopUpTitle(): Promise<string> {
        return await this.removeDrawingPopUpTitle.getText();
    }

    async getRemoveDrawingPopUpMessage(): Promise<string> {
        return await this.removeDrawingPopUpMessage.getText();
    }

    async clickOkButtonOnRemoveDrawingDialogue(): Promise<void> {
        await this.okButtonOnRemoveDrawingDialogue.click();
    }
}