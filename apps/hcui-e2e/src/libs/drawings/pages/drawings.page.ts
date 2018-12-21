import { browser, by, element, protractor } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';

const path = require('path');

export class DrawingsPage {
    // Unique page elements
    nextSelectSystemsButton = browser.element(by.id('btnSelectSystems'));
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoading = browser.element(by.id('preview-loading'));
    previewImageThumbnail = browser.element(by.id('thumbnail-image'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));
    drawingList = browser.element(by.id('drawing-list'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    deleteDrawingPopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
    noButtonOnDeleteDrawingDialogue = this.deleteDrawingPopUp.element(by.cssContainingText('span.dx-button-text', 'No'));

    // Drawing specific elements
    getDrawingRow(rowNumber) { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getThumbnailElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('img[data-test="thumbnail"]')); };
    getDrawingNameElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingScaleElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('div[data-test="drawing-scale"]')) };
    getDrawingUploadDateTimeElement(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); };
    getEditDrawingButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBox(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('input[data-test="drawing-name-input"]')); };
    getAcceptEditButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-accept-edit-button"]')); };
    getCancelEditButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-cancel-edit-button"]')); };
    getDeleteDrawingButton(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('i[data-test="drawing-delete-button"]')); };
    getDrawingLoadingIndicator(rowNumber) { return this.getDrawingRow(rowNumber).element(by.css('[data-test="drawing-loading-indicator"]')); };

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

    verifyAcceptEditButtonIsDisplayed(rowNumber): any {
        return this.getAcceptEditButton(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    verifyCancelEditButtonIsDisplayed(rowNumber): any {
        return this.getCancelEditButton(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    verifyEditDrawingInputBoxIsDisplayed(rowNumber): any {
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

    clickNextSelectSystemButton(): any {
        return this.nextSelectSystemsButton.click().then(() => {
            return true;
        }, () => {
            return false;
        }
        )
    }

    checkIfRowIsDisplayed(rowNumber): any {
        return this.getDrawingRow(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    clickPreviewImage(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        this.getThumbnailElement(rowNumber).click();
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
        browserWaitUntilElementIsClickable(this.getThumbnailElement(rowNumber), 2500000);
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
            browserWaitUntilElementIsClickable(this.getThumbnailElement(rowNumber), 15000);
        })
    }
}

