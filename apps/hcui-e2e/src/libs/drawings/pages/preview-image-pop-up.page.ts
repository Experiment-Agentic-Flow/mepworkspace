import { browser, by, element, protractor } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { DrawingsPage } from './drawings.page';

const drawingsPage = new DrawingsPage();

export class PreviewImagePopUpPage {
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoadingIndicator = browser.element(by.id('preview-loading-indicator'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));

    closePreviewImage(): any {
        this.previewImageCloseButton.click();
        browserWaitUntilInvisibilityOf(this.previewPopup, 1000);
    }    

    getPreviewImageTitle(): any {
        return this.previewPopup.getAttribute('ng-reflect-title');
    };

    getAllPreviewImageTitles(): any {
        return drawingsPage.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const previewImageTitles: string[] = [];
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                drawingsPage.getDrawingThumbnailElement(i).click();
                browserWaitUntilInvisibilityOf(this.previewLoadingIndicator, 20000);
                this.getPreviewImageTitle().then((previewImageTitle) => {
                    previewImageTitles.push(previewImageTitle);
                })
                this.closePreviewImage();
            }
            return previewImageTitles;
        })
    }


}