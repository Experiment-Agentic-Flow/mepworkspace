import { browser, by, protractor, ElementFinder } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';
import { DeleteDrawingPopUpPage } from './delete-drawing-pop-up.page';
import { PreviewImagePopUpPage } from './preview-image-pop-up.page';
const path = require('path');

const pathToDrawings = '../../../../test-data/pdf-drawings/';

export class DrawingsPage {
    static pageURL = browser.baseUrl + '/drawings';
    drawingList = browser.element(by.id('drawing-list'));
    allDrawingsInTheDrawingList = this.drawingList.all(by.className('dx-item dx-list-item'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    allDrawings = this.drawingList.all(by.css('[id*="drawing_"]'));
    selectSystemsButton = browser.element(by.id('select-systems-button'));
    uploadSelectedFilesInput = browser.element(by.css('input[type="file"]'));
    browseFilesButton = browser.element(by.cssContainingText('span.dx-button-text', 'Browse files'));
    disabledListItem = this.drawingList.element(by.className('dx-state-disabled dx-item dx-list-item'));
    allReorderDrawingIcons = browser.element.all(by.className('dx-list-reorder-handle'));
    continueWithoutDrawingsLink = browser.element(by.id('no-drawings-systems-link'));
    drawingEditor = browser.element(by.id('drawingEditor'));
    editDrawingInput = browser.element(by.css('[data-test="drawing-name-input"]'));
    drawingConverting = browser.element(by.css('[data-test="drawing-converting-indicator"]'));

    getDrawingRowElement(rowNumber): any { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getDrawingThumbnailElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('img[data-test="drawing-thumbnail"]')); };
    getDrawingNameElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingUploadDateTimeElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-upload-date"]'));}
    getEditDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBoxElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-name-input"]')); };
    getDeleteDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-delete-button"]')); };
    getDrawingConvertingIndicatorElement(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-converting-indicator"]')); };
    getBlankDrawingNameErrorMessageElement(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.className('text-danger')); }
    getPreviewContainer(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="preview-container"]')); }
    getPreviewImageExpandIcon(rowNumber) { return this.getPreviewContainer(rowNumber).element(by.css('i[class$="thumbnail-expand"]')) }

    async navigate() {
       await browser.get(browser.baseUrl + '/drawings');
       await browserWaitUntilVisibilityOf(this.browseFilesButton, 20000)
    }

    getFirstDrawingThumbnailUrlOnDrawingsList(): Promise<string> {
        return this.getDrawingThumbnailElement(0).getAttribute('src');
    }

    isEditDrawingIconClickable(rowNumber): Promise<boolean> {
        return this.getEditDrawingButtonElement(rowNumber).click().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    getTextDisplayedInDrawingNameInputBox(rowNumber): Promise<string> {
        return this.getEditDrawingNameInputBoxElement(rowNumber).getAttribute('value');
    }

    async sendBackspaceInDrawingNameInputBox(rowNumber) {
        const enteredText = await this.getTextDisplayedInDrawingNameInputBox(rowNumber);
            for (let i = 0; i < enteredText.length; i++) {
                await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.BACK_SPACE);
            }
    }

    getBlankDrawingNameErrorMessageText(rowNumber): Promise<string> {
        return this.getBlankDrawingNameErrorMessageElement(rowNumber).getText();
    }

    isBlankDrawingErrorMessageDisplayed(rowNumber): Promise<boolean> {
        return this.getBlankDrawingNameErrorMessageElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isDeleteDrawingIconClickable(rowNumber): any {
        const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
        return this.getDeleteDrawingButtonElement(rowNumber).click().then(() => {
            deleteDrawingPopUpPage.clickCancelOnDeleteDrawingDialogue();
            return true;
        }, () => {
            return false;
        })
    }

    isDrawingThumbnailClickable(rowNumber): any {
        return this.getPreviewImageExpandIcon(rowNumber).click().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async dragAndDropFromTo(sourceRowNo, destinationRowNo) {
        await browser.executeScript('arguments[0].scrollIntoView()', this.allReorderDrawingIcons.get(sourceRowNo));
        await browser.actions().dragAndDrop(this.allReorderDrawingIcons.get(sourceRowNo), this.allReorderDrawingIcons.get(destinationRowNo)).perform();
    }

    getNumberOfDisplayedReorderDrawingIcons(): any {
        let noOfDisplayedReorderDrawingIcons = 0;
        return this.allReorderDrawingIcons.count().then((noOfRows) => {
            for (let rowIndex = 0; rowIndex <= noOfRows - 1; rowIndex++) {
                this.allReorderDrawingIcons.isDisplayed().then((iconIsDisplayed) => {
                    noOfDisplayedReorderDrawingIcons = noOfDisplayedReorderDrawingIcons + 1;
                }, () => {
                    noOfDisplayedReorderDrawingIcons = noOfDisplayedReorderDrawingIcons;
                })
            }
            return noOfDisplayedReorderDrawingIcons;
        })
    }

    isBusyIndicatorDisplayedOnDrawingsPage(): any {
        const busyIndicatorPage = new BusyIndicatorPage();
        return busyIndicatorPage.isBusyIndicatorDisplayed();
    }

    async clearSearchDrawingFilterInputBox() {
        const enteredText = await this.searchBox.getAttribute('value');
        for (let i = 0; i < enteredText.length; i++) {
            await this.searchBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async clickBackToEstimatesButton() {
        const secondaryNavigationPage = new SecondaryNavigationPage();
        await secondaryNavigationPage.clickEstimateLink();
    }

    clickDrawingName(rowNumber) {
        this.getDrawingNameElement(rowNumber).click();
        browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    getDrawingName(rowNumber): Promise<string> {
        return this.getDrawingNameElement(rowNumber).getText();
    };

    async clickEditDrawingButton(rowNumber) {
        await this.getEditDrawingButtonElement(rowNumber).click();
        await browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async renameDrawing(rowNumber, newDrawingName) {
        await this.getEditDrawingButtonElement(rowNumber).click().then(() => {
            this.editDrawingInput.sendKeys(newDrawingName + protractor.Key.ENTER)
        })
    }

    isEditDrawingInputBoxDisplayed(rowNumber) {
        return this.getEditDrawingNameInputBoxElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    getTextFromEditDrawingNameBox(rowNumber): Promise<string> {
        return this.getEditDrawingNameInputBoxElement(rowNumber).getAttribute('value');
    }

    clearDrawingNameInEditDrawingBox(rowNumber) {
        this.getEditDrawingNameInputBoxElement(rowNumber).click();
        this.getEditDrawingNameInputBoxElement(rowNumber).clear();
    }

    enterNewDrawingName(rowNumber, newDrawingName) {
        this.getEditDrawingNameInputBoxElement(rowNumber).click();
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(newDrawingName);
    }

    commitEditUsingEnterKey(rowNumber) {
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ENTER);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    cancelEditUsingEscapeKey(rowNumber) {
        this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ESCAPE);
        browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    getDrawingUploadDate(rowNumber): Promise<string> {
        return this.getDrawingUploadDateTimeElement(rowNumber).getText().then((uploadDateTime) => {
            return uploadDateTime.slice(0, 20);
        });
    }

    getDrawingUploadTime(rowNumber): Promise<number> {
        return this.getDrawingUploadDateTimeElement(rowNumber).getText().then((uploadDateTime) => {
            return parseFloat(uploadDateTime.slice(11, 16));
        });
    }

    isDisabledListItemDisplyed(): Promise<boolean> {
        return <any>this.disabledListItem.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    isDrawingRowDisplayed(rowNumber): Promise<boolean> {
        return this.getDrawingRowElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    clickDeleteDrawingButton(rowNumber): Promise<void> {
        return <any>this.getDeleteDrawingButtonElement(rowNumber).click();
    }

    async clearSearchBox() {
        await this.searchBox.click();
        await this.searchBox.clear();
    }

    async enterTextInSearchBox(text, sendEnterKey: boolean = false) {
        await this.searchBox.click();

        if (sendEnterKey) {
            await this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            await this.searchBox.sendKeys(text);
        }
    }

    getNumberOfDrawingsInTheList(): Promise<number> {
        return <any>this.allDrawings.count();
    }

    getAllDrawingNames(): Promise<string[]> {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const drawingNames: string[] = [];
            for (let i = 0; i <= noOfDrawings - 1; i++) {
                this.getDrawingName(i).then((drawingName) => {
                    drawingNames.push(drawingName);
                });
            }
            return drawingNames;
        })
    }

    getDisplayedDrawingNames(): Promise<string[]> {
        return this.getNumberOfDrawingsInTheList().then((noOfDrawings) => {
            const drawingNames: string[] = [];
            for (let i = 0; i <= noOfDrawings; i++) {
                this.isDrawingRowDisplayed(i).then((rowIsDisplayed) => {
                    if (rowIsDisplayed === true) {
                        this.getDrawingName(i).then((drawingName) => {
                            drawingNames.push(drawingName);
                        })
                    }
                })
            }
            return drawingNames;
        })
    }

    async getDisplayedDrawingsNumber(): Promise<number> {
        const noOfDrawings = await this.getNumberOfDrawingsInTheList();
        let noOfDrawingsDisplayed = 0;
        for (let i = 0; i <= noOfDrawings - 1; i++) {
            if (await this.isDrawingRowDisplayed(i)) {
                noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
            }
        }
        return noOfDrawingsDisplayed;
    }

    clickSelectSystemButton() {
        return this.selectSystemsButton.click().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    clickDrawingThumbnail(rowNumber): any {
        browser.actions().mouseMove(this.drawingList);
        this.getPreviewImageExpandIcon(rowNumber).click();
    }

    async uploadSingleFile(drawingName: string) {
        const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
        await browser.waitForAngularEnabled(false);
    
        const drawingFilePath = path.resolve(__dirname, pathToDrawings + this.ensureFileExtension(drawingName));
    
        await this.uploadSelectedFilesInput.clear();
        await this.uploadSelectedFilesInput.sendKeys(drawingFilePath);
        const convertingSpinner = this.drawingConverting;
        await browserWaitUntilVisibilityOf(convertingSpinner, 1500000);
        await browserWaitUntilInvisibilityOf(convertingSpinner, 1500000);
    
        await browser.waitForAngularEnabled(isWaitForAngularEnabled);
    }

    ensureFileExtension(filename: string) {
        return filename.indexOf('.pdf') > 0 ? filename : filename.concat('.pdf');
    }
}

