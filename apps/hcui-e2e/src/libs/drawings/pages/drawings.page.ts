import { browser, by, element, protractor, promise } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilStalenessOf } from '../../common/utils/browser-wait-helper.util';

const path = require('path');

export class DrawingsPage {
    // Unique page elements
    drawingList = browser.element(by.id('drawing-list'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoadingIndicator = browser.element(by.id('preview-loading-indicator'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
    noButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'No'));
    selectSystemsButton = browser.element(by.id('select-systems-button'));

    // Drawing specific elements
    getDrawingRow(rowNumber) { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getDrawingThumbnailElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('img[data-test="drawing-thumbnail"]')); };
    getDrawingNameElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingScaleElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('div[data-test="drawing-scale"]')) };
    getDrawingUploadDateTimeElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); };
    getEditDrawingButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBox(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('input[data-test="drawing-name-input"]')); };
    getAcceptEditButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-accept-edit-button"]')); };
    getCancelEditButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-cancel-edit-button"]')); };
    getDeleteDrawingButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-delete-button"]')); };
    getDrawingConvertingIndicator(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('[data-test="drawing-converting-indicator"]')); };

    getPreviewImageTitle(): any {
        return this.previewPopup.getAttribute('ng-reflect-title');
    };

    getDrawingNameText(rowNumber): any {
        return this.getDrawingNameElement(rowNumber).getText();
    };

    getDrawingScaleText(rowNumber): any {
        return this.getDrawingScaleElement(rowNumber).getText();
    }

    getDrawingUploadDate(rowNumber): any {
        return this.getDrawingUploadDateTimeElement(rowNumber).getText().then((uploadDateTime) => {
            return uploadDateTime.slice(0, 10);
        });
    }

    getDrawingUploadTime(rowNumber): any {
        return this.getDrawingUploadDateTimeElement(rowNumber).getText().then((uploadDateTime) => {
            return parseFloat(uploadDateTime.slice(11, 16));
        });
    }

    clickDrawingName(rowNumber): any {
        this.getDrawingNameElement(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBox(rowNumber), 10000);
    }

    IsDrawingRowDisplayed(rowNumber): any {
        return this.getDrawingRow(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    IsAcceptEditButtonDisplayed(rowNumber): any {
        return this.getAcceptEditButton(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    IsCancelEditButtonDisplayed(rowNumber): any {
        return this.getCancelEditButton(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    IsEditDrawingInputBoxDisplayed(rowNumber) {
        return this.getEditDrawingNameInputBox(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    clickDeleteDrawingButton(rowNumber): any {
        this.getDeleteDrawingButton(rowNumber).click();
        browserWaitUntilVisibilityOf(this.deleteDrawingPopUp, 10000);
    }

    clickYesOnDeleteDrawingDialogue(): any {
        this.deleteDrawingPopUp.click();
        browser.actions().mouseMove(this.yesButtonOnDeleteDrawingDialogue).perform();
        this.yesButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    clickNoOnDeleteDrawingDialogue(): any {
        this.deleteDrawingPopUp.click();
        browser.actions().mouseMove(this.noButtonOnDeleteDrawingDialogue).perform();
        this.noButtonOnDeleteDrawingDialogue.click();
        browserWaitUntilInvisibilityOf(this.deleteDrawingPopUp, 1000);
    }

    clickEditDrawingButton(rowNumber): any {
        this.getEditDrawingButton(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBox(rowNumber), 10000);
    }

    enterNewDrawingName(rowNumber, newDrawingName): any {
        this.getEditDrawingNameInputBox(rowNumber).click();
        this.getEditDrawingNameInputBox(rowNumber).clear();
        this.getEditDrawingNameInputBox(rowNumber).sendKeys(newDrawingName);
    }

    commitEditUingAcceptEditButton(rowNumber): any {
        this.getAcceptEditButton(rowNumber).click();
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBox(rowNumber), 10000);
    }

    commitEditUsingEnterKey(rowNumber): any {
        this.getEditDrawingNameInputBox(rowNumber).sendKeys(protractor.Key.ENTER);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBox(rowNumber), 10000);
    }

    cancelEditUsingEscapeKey(rowNumber): any {
        this.getEditDrawingNameInputBox(rowNumber).sendKeys(protractor.Key.ESCAPE);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBox(rowNumber), 10000);
    }

    cancelEditUsingCancelEditButton(rowNumber): any {
        this.getCancelEditButton(rowNumber).click();
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBox(rowNumber), 10000);
    }

    enterTextInSearchBox(text, sendEnterKey: boolean = false): any {
        this.searchBox.click();
        this.searchBox.clear();
        if (sendEnterKey) {
            this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            this.searchBox.sendKeys(text);
        }
    }

    getNumberOfDrawingsInTheList() {
        return this.allDrawingsInTheDrawingList.count();
    }

    getDisplayedDrawingsCount() {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            let noOfDrawingsDisplayed = 0;
            for (let i = 0; i <= noOfDrawings - 1; i++) {

                if (this.IsDrawingRowDisplayed(i)) {
                    noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
                }
            }
            return noOfDrawingsDisplayed;
        });
    }

    clickSelectSystemButton() {
        return this.selectSystemsButton.click().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    clickPreviewImage(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        return this.getDrawingThumbnailElement(rowNumber).click();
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
        browserWaitUntilElementIsClickable(this.getDrawingThumbnailElement(rowNumber), 2500000);
    }

    uploadSingleFile(filepath: string) {
        element(by.css('input[type="file"]')).sendKeys(filepath);
    }

    uploadFilesOneByOne(...fileNames): any {
        fileNames.forEach((fileName) => {
            const pathToDrawings = '../../../../test-data/pdf-drawings/';
            const fileToUpload = pathToDrawings + fileName;
            const absolutePath = path.resolve(__dirname, fileToUpload);
            element(by.css('input[type="file"]')).sendKeys(absolutePath);

            browserWaitUntilVisibilityOf(this.allDrawingsInTheDrawingList.last(), 15000);
        });

        this.getNumberOfDrawingsInTheList().then((count) => {
            const rowNumber = count - 1;
            browserWaitUntilElementIsClickable(this.getDrawingThumbnailElement(rowNumber), 15000);
        })
    }
}

