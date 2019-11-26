import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class DeleteDrawingPopUpPage {
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    deleteDrawingButton = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Delete drawing'));
    cancelButton = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Cancel'));

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.deleteDrawingButton, 10000);
    }
    
    async clickDeleteDrawing() {
        await this.deleteDrawingPopUp.click();
        
        await browser.actions().mouseMove(this.deleteDrawingButton).perform();
        await this.deleteDrawingButton.click();
        await browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 120000);
    }

    async clickCancelDrawing() {
        await this.deleteDrawingPopUp.click();
        await this.cancelButton.click();
        await browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 120000);
    }  

    async isDeleteDrawingPopUpDisplayed(): Promise<boolean> {
        return await this.deleteDrawingPopUp.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
}