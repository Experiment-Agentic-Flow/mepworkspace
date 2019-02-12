import { browser, by } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { DrawingsPage } from './drawings.page';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';

const drawingsPage = new DrawingsPage();
const busyIndicatorPage = new BusyIndicatorPage();

export class PreviewImagePopUpPage {
    previewPopup = browser.element(by.id('preview-popup'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));

    isBusyIndicatorDisplayedOnPreviewImagePopUp() : Promise<boolean> {
        return busyIndicatorPage.isBusyIndicatorDisplayed();
    }

    closePreviewImage() {
        this.previewImageCloseButton.click();
        browserWaitUntilInvisibilityOf(this.previewPopup, 1000);
    }    

    getPreviewImageTitle() {
        return this.previewPopup.getAttribute('ng-reflect-title');
    };

    getAllPreviewImageTitles(): Promise<string[]> {
        return drawingsPage.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const previewImageTitles: string[] = [];
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                drawingsPage.getDrawingThumbnailElement(i).click();
                browserWaitUntilVisibilityOf(this.previewImage, 20000);
                this.getPreviewImageTitle().then((previewImageTitle) => {
                    previewImageTitles.push(previewImageTitle);
                })
                this.closePreviewImage();
            }
            return previewImageTitles;
        })
    }


}