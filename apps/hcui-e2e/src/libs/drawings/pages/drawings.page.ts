import { browser, by, protractor, ElementFinder } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilExpression, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { DeleteDrawingPopUpPage } from './delete-drawing-pop-up.page';
const path = require('path');
const dateFormat = require('dateformat');
const pathToDrawings = '../../../../test-data/pdf-drawings/';

export class DrawingsPage {
    static pageURL = browser.baseUrl + '/drawings';

    drawingList = browser.element(by.id('drawing-list'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    clearSearchBoxIcon = this.drawingList.element(by.className('dx-icon dx-icon-clear'));
    allDrawings = this.drawingList.all(by.css('[id*="drawing_"]'));
    selectSystemsButton = browser.element(by.id('select-systems-button'));
    uploadSelectedFilesInput = browser.element(by.css('input[type="file"]'));
    browseFilesButton = browser.element(by.cssContainingText('span.dx-button-text', 'Browse files'));
    allReorderDrawingHandles = browser.element.all(by.className('dx-list-reorder-handle'));
    continueWithoutDrawingsLink = browser.element(by.id('no-drawings-systems-link'));
    drawingEditor = browser.element(by.id('drawingEditor'));
    editDrawingInput = browser.element(by.css('[data-test="drawing-name-input"]'));
    allUploadedDrawings = browser.element.all(by.css('[data-test="drawing-upload-date"]'));
    private allDrawingNames = browser.element.all(by.css('[data-test="drawing-name"]'));

    getDrawingRowElement(rowNumber): any { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getDrawingThumbnailElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('img[data-test="drawing-thumbnail"]')); };
    getDrawingNameElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingUploadedDateElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); }
    getEditDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('i[data-test="drawing-begin-edit-button"]')); };
    getEditDrawingNameInputBoxElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-name-input"]')); };
    getDeleteDrawingButtonElement(rowNumber): any { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-delete-button"]')); };
    getDrawingConvertingIndicatorElement(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-converting-indicator"]')); };
    getBlankDrawingNameErrorMessageElement(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.className('text-danger')); }
    getPreviewContainer(rowNumber) { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="preview-container"]')); }
    getPreviewImageExpandIcon(rowNumber) { return this.getPreviewContainer(rowNumber).element(by.css('i[class$="thumbnail-expand"]')) }

    async clickContinueWithoutDrawingLink(): Promise<void> {
        await this.continueWithoutDrawingsLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 120000);
    }

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.browseFilesButton, 20000)
    }

    isBlankDrawingErrorMessageDisplayed(rowNumber): Promise<boolean> {
        return this.getBlankDrawingNameErrorMessageElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isEditDrawingInputBoxDisplayed(rowNumber) {
        return this.getEditDrawingNameInputBoxElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async getFirstDrawingThumbnailUrlOnDrawingsList(): Promise<string> {
        return await this.getDrawingThumbnailElement(0).getAttribute('src');
    }

    async getDrawingName(rowNumber): Promise<string> {
        //await browserWaitUntilVisibilityOf(this.drawingList, 1000);
        return await this.getDrawingNameElement(rowNumber).getText();
    };

    async getDrawingNameInputBoxText(rowNumber): Promise<string> {
        return await this.getEditDrawingNameInputBoxElement(rowNumber).getAttribute('value');
    }

    async getDrawingNameBlankErrorMessageText(rowNumber): Promise<string> {
        return await this.getBlankDrawingNameErrorMessageElement(rowNumber).getText();
    }

    async dragAndDropFromTo(sourceRowNo, destinationRowNo) {
        await browser.executeScript('arguments[0].scrollIntoView()', await this.allReorderDrawingHandles.get(sourceRowNo));
        await browser.actions().dragAndDrop(
            await this.allReorderDrawingHandles.get(sourceRowNo),
            await this.allReorderDrawingHandles.get(destinationRowNo)
        ).perform();

        await browser.sleep(2000); // delay for redraw.
    }

    async clearSearchDrawingFilterInputBox() {
        const enteredText = await this.searchBox.getAttribute('value');
        for (let i = 0; i < enteredText.length; i++) {
            await this.searchBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async clickBackToEstimatesLink(waitForLoad = true) {
        const secondaryNavigationPage = new SecondaryNavigationPage();
        await secondaryNavigationPage.clickEstimateLink(waitForLoad);
    }

    async clickDrawingName(rowNumber) {
        await this.getDrawingNameElement(rowNumber).click();
        await browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async clickEditDrawingButton(rowNumber) {
        await this.getEditDrawingButtonElement(rowNumber).click();
        await browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async clickDeleteDrawingButton(rowNumber) {
        await <any>this.getDeleteDrawingButtonElement(rowNumber).click();
    }

    async clearDrawingNameUsingBackSpaces(rowNumber) {
        const enteredText = await this.getDrawingNameInputBoxText(rowNumber);
        for (let i = 0; i < enteredText.length; i++) {
            await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async renameDrawing(rowNumber, newDrawingName) {
        await this.getEditDrawingButtonElement(rowNumber).click().then(() => {
            this.editDrawingInput.sendKeys(newDrawingName + protractor.Key.ENTER)
        });
        await browserWaitUntilInvisibilityOf(this.editDrawingInput, 120000);
    }

    async clearDrawingNameInEditDrawingBox(rowNumber) {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.CONTROL + protractor.Key.DELETE);
    }

    async enterNewDrawingName(rowNumber, newDrawingName) {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(newDrawingName);
    }

    async commitEditUsingEnterKey(rowNumber) {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ENTER);
        await browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async cancelEditUsingEscapeKey(rowNumber) {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ESCAPE);
        await browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async getDrawingUploadedText(rowNumber): Promise<string> {
        return await this.getDrawingUploadedDateElement(rowNumber).getText();
    }

    async clearSearchBox() {
        await this.clearSearchBoxIcon.click();
    }

    async enterTextInSearchBox(text, sendEnterKey: boolean = false) {
        await this.searchBox.click();

        if (sendEnterKey) {
            await this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            await this.searchBox.sendKeys(text);
        }
    }

    async getAllDrawingNames() {
        const names = await this.allDrawingNames.getText();
        return names;
    }

    async getNumberOfDrawingsInTheList() {
        return await <any>this.allDrawings.count();
    }

    async getDisplayedDrawingsNumber(): Promise<number> {
        const noOfDrawings = await this.getNumberOfDrawingsInTheList();
        let noOfDrawingsDisplayed = 0;
        for (let i = 0; i <= noOfDrawings - 1; i++) {
            if (await this.getDrawingRowElement(i).isDisplayed().then(() => true, () => false)) {
                noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
            }
        }
        return noOfDrawingsDisplayed;
    }

    async clickSelectSystemButton() {
        await this.selectSystemsButton.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 75000);
    }

    async clickDrawingThumbnail(rowNumber) {
        //await browser.actions().mouseMove(this.drawingList);
        await this.getPreviewImageExpandIcon(rowNumber).click();
    }

    async uploadSingleFile(drawingName: string, numberOfpages = 1, retryCount = 1) {
        const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
        await browser.waitForAngularEnabled(false);

        const drawingsCountBeforeUpload = await this.allUploadedDrawings.count();
        const drawingFilePath = path.resolve(__dirname, pathToDrawings + this.ensureFileExtension(drawingName));
        await this.uploadSelectedFilesInput.clear();
        await this.uploadSelectedFilesInput.sendKeys(drawingFilePath);

        const uploaded = await browserWaitUntilExpression(
            async () => (await this.allUploadedDrawings.count()) === drawingsCountBeforeUpload + numberOfpages
            , 60000
        );

        if (!uploaded && retryCount > 0) {
            await this.uploadSingleFile(drawingName, numberOfpages, --retryCount);
        }

        await browser.waitForAngularEnabled(isWaitForAngularEnabled);
    }

    async uploadMultipleFiles(...fileNames) {

        const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
        await browser.waitForAngularEnabled(false);

        const drawingsCountBeforeUpload = await this.allUploadedDrawings.count();

        for (let i = 0; i <= fileNames.length - 1; i++) {
            const drawingFilePath = path.resolve(__dirname, pathToDrawings + this.ensureFileExtension(fileNames[i]));
            await this.uploadSelectedFilesInput.clear();
            await this.uploadSelectedFilesInput.sendKeys(drawingFilePath);
            await new Promise(resolve => setTimeout(() => resolve(true), 1000));
        }

        await browserWaitUntilExpression(async () => (await this.allUploadedDrawings.count()) === drawingsCountBeforeUpload + fileNames.length);

        await browser.waitForAngularEnabled(isWaitForAngularEnabled);
    }

    private ensureFileExtension(filename: string) {
        return filename.indexOf('.pdf') > 0 ? filename : filename.concat('.pdf');
    }

    async deleteDrawing(rowNumber) {
        const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

        await browser.executeScript('window.scrollTo(0,100000);')
        await this.getDeleteDrawingButtonElement(rowNumber).click();
        await browserWaitUntilVisibilityOf(deleteDrawingPopUpPage.deleteDrawingPopUp, 10000);
        await deleteDrawingPopUpPage.clickDeleteDrawing();
    }

    async deleteAllDrawings() {
        const drawingCount = await this.getNumberOfDrawingsInTheList() - 1;
        for (let i = drawingCount; i >= 0; i--) {
            await this.deleteDrawing(i);
        }
    }
}

