import { browser, by, element, protractor, ElementFinder } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../utils/browser-wait-helper.util';
import { getCurrentTime } from '../utils/date-time-helper.util';
const path = require('path');

export class DrawingsPage {
    nextSelectSystemsButton = browser.element(by.id('btnSelectSystems'));
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoading = browser.element(by.id('preview-loading'));
    previewImageThumbnail = browser.element(by.id('thumbnail-image'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));
    drawingList = browser.element(by.id('drawing-list'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));

    enterTextInSearchBox(sendEnterKey, text): any {
        this.searchBox.click();
        this.searchBox.clear();
        if (sendEnterKey === 'YES') {
            this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            this.searchBox.sendKeys(text);
        }
    }

    getNumberOfDrawingsInTheList(): any {
        return this.allDrawingsInTheDrawingList.count();
    }

    getDisplayedDrawingsNumber(): any {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            let noOfDrawingsDisplayed = 0;
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                if (this.checkIfRowIsDisplayed(i)) {
                    noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
                } else {
                    noOfDrawings = noOfDrawings;
                }
            }
            return noOfDrawingsDisplayed;
        })
    }

    getDrawingName(rowNumber): any {
        return this.drawingList.element(by.id('drawing-name_' + rowNumber)).getText();
    }

    getDrawingUploadDate(rowNumber): any {
        return this.drawingList.element(by.id('drawing-upload-date_' + rowNumber)).getText().then((uploadDateTime) => {
            return uploadDateTime.slice(0, 10);
        });
    }

    getDrawingUploadTime(rowNumber): any {
        return this.drawingList.element(by.id('drawing-upload-date_' + rowNumber)).getText().then((uploadDateTime) => {
            return parseFloat(uploadDateTime.slice(11, 16));
        });
    }

    getDrawingScale(rowNumber): any {
        return this.drawingList.element(by.id('drawing-scale_' + rowNumber)).getText();
    }

    getPreviewImageTitle(): any {
        return this.previewPopup.getAttribute('ng-reflect-title');
    }

    checkIfNextSelectSystemButtonIsClickable(): any {
        return this.nextSelectSystemsButton.click().then(() => {
            return true;
        }, () => {
            return false;
        }
        )
    }

    checkIfRowIsDisplayed(rowNumber): any {
        return this.drawingList.element(by.id('drawing-name_' + rowNumber)).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    clickPreviewImage(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        this.drawingList.element(by.id('drawing-thumbnail_' + rowNumber)).click();
        browserWaitUntilInvisibilityOf(this.previewLoading, 20000);
    }

    closePreviewImage(): any {
        this.previewImageCloseButton.click();
        browserWaitUntilInvisibilityOf(this.previewPopup, 1000);
    }

    uploadMultipleFiles(noOfFiles, ...fileNames) {
        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const absolutePaths: string[] = [];
        fileNames.forEach((fileName) => {
            const fileToUpload = pathToDrawings + fileName;
            const absolutePath = path.resolve(__dirname, fileToUpload);
            absolutePaths.push(absolutePath);
        })

        let input = absolutePaths[0];
        for (let i = 1; i <= absolutePaths.length - 1; i++) {
            input = input + "\n" + absolutePaths[i]
        }

        element(by.css('input[type="file"]')).sendKeys(input);

        const rowNumber = noOfFiles - 1;
        browserWaitUntilElementIsClickable(this.drawingList.element(by.id('drawing-thumbnail_' + rowNumber)), 2500000);
    }

    uploadFilesOneByOne(...fileNames): any {
        fileNames.forEach((fileName) => {
            const pathToDrawings = '../../../../test-data/pdf-drawings/';
            const fileToUpload = pathToDrawings + fileName;
            const absolutePath = path.resolve(__dirname, fileToUpload);
            element(by.css('input[type="file"]')).sendKeys(absolutePath);

            browserWaitUntilVisibilityOf(this.allDrawingsInTheDrawingList.last(), 10000);
        });

        this.getNumberOfDrawingsInTheList().then((count) => {
            const rowNumber = count - 1;
            browserWaitUntilElementIsClickable(this.drawingList.element(by.id('drawing-thumbnail_' + rowNumber)), 1000);
        })
    }

    verifyUploadTime(rowNumber): any {
        return this.getDrawingUploadTime(rowNumber).then((uploadTime) => {
            if ((getCurrentTime() - uploadTime) <= 0.05) {
                return true;
            } else {
                return false;
            }
        })
    }
}

