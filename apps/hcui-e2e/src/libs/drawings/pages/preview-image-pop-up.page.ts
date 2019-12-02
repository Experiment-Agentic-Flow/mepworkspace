import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { DrawingsPage } from './drawings.page';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';

export class PreviewImagePopUpPage {
    previewPopup = browser.element(by.id('preview-popup'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = this.previewPopup.element(by.css("i[class$='-cancel']"));

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.previewPopup, 10000);
    }

    async isBusyIndicatorDisplayed() {
        const busyIndicatorPage = new BusyIndicatorPage();
        return busyIndicatorPage.isBusy();
    }

    async closePreviewImage(): Promise<void> {
        await this.previewImageCloseButton.click();
        await browserWaitUntilInvisibilityOf(this.previewPopup, 1000);
    }

    async isPreviewImageDisplayed(): Promise<boolean> {
        return await this.previewImage.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
}
