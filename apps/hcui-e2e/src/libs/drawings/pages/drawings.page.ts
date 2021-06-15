import { browser, by, protractor, ElementFinder, ExpectedConditions } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf, browserWaitUntilExpression, browserWaitUntilUrlIs, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { DeleteDrawingPopUpPage } from './delete-drawing-pop-up.page';
import { SystemsPage } from '../../systems/pages/systems.page';
import { ScheduleItemsPage } from '../../estimate-setup/schedule-items/pages/schedule-items.page';

const path = require('path');
const dateFormat = require('dateformat');
const pathToDrawings = '../../../../test-data/pdf-drawings/';

export class DrawingsPage {
    static pageURL = browser.baseUrl + '/drawings';

    drawingList = browser.element(by.id('drawing-list'));
    searchBox = this.drawingList.element(by.className('dx-texteditor-input'));
    clearSearchBoxIcon = this.drawingList.element(by.className('dx-icon dx-icon-clear'));
    allDrawings = this.drawingList.all(by.css('[id*="drawing_"]'));
    selectDrawingsLink = browser.element(by.id('drawings-link'));
    selectScheduledItemsButton = browser.element(by.id('select-systems-button'));
    selectSystemsLink = browser.element(by.id('systems-link'));
    nextScheduleItemsButton = browser.element(by.id('nextScheduleItemsButton'));
    nextSystemsButton = browser.element(by.id('nextSystemsButton'));
    nextTakeoffButton = browser.element(by.id('nextTakeOffButton'));
    uploadSelectedFilesInput = browser.element(by.css('input[type="file"]'));
    browseFilesButton = browser.element(by.cssContainingText('span.dx-button-text', 'Browse files'));
    allDrawingRows = this.drawingList.element(by.css('div[class="dx-scrollable-wrapper"]')).element(by.css('div[class="dx-scrollable-container"]')).element(by.css('div[class="dx-scrollable-content"]')).element(by.css('div[class="dx-scrollview-content"]')).all(by.css('div[class="dx-item dx-list-item"]'));
    allReorderDrawingHandles = browser.element.all(by.className('dx-list-reorder-handle'));
    continueWithoutDrawingsLink = browser.element(by.id('btnNavigateSystems'));
    drawingEditor = browser.element(by.id('drawingEditor'));
    editDrawingInput = browser.element(by.css('[data-test="drawing-name-input"]'));
    allUploadedDrawings = browser.element.all(by.css('[data-test="drawing-upload-date"]'));
    private allDrawingNames = browser.element.all(by.css('[data-test="drawing-name"]'));

    getReorderHandleForRow(rowNumber: number): ElementFinder { 
        return this.allDrawingRows.get(rowNumber).element(by.css('div[class^="dx-list-item-after-bag"]')).element(by.css('div[class^="dx-list-reorder-handle"]')) 
    }
    getDrawingRowElement(rowNumber): ElementFinder { return this.drawingList.element(by.id('drawing_' + rowNumber)); };
    getDrawingThumbnailElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('img[data-test="drawing-thumbnail"]')); };
    getDrawingNameElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-name"]')); };
    getDrawingUploadedDateElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('div[data-test="drawing-upload-date"]')); }
    getEditDrawingButtonElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.id('iconEditDrawing')); };
    getEditDrawingNameInputBoxElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-name-input"]')); };
    getDeleteDrawingButtonElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-delete-button"]')); };
    getDrawingConvertingIndicatorElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="drawing-converting-indicator"]')); };
    getBlankDrawingNameErrorMessageElement(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.className('text-danger')); }
    getPreviewContainer(rowNumber): ElementFinder { return this.getDrawingRowElement(rowNumber).element(by.css('[data-test="preview-container"]')); }
    getPreviewImageExpandIcon(rowNumber): ElementFinder { return this.getPreviewContainer(rowNumber).element(by.css('i[class$="thumbnail-expand"]')) }

    async clickContinueWithoutDrawingLink(): Promise<void> {
        await this.continueWithoutDrawingsLink.click();
        await browserWaitUntilUrlIs((browser.baseUrl + '/systems'),10000);
    }

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.browseFilesButton, 20000)
    }

    async isBlankDrawingErrorMessageDisplayed(rowNumber): Promise<boolean> {
        return await this.getBlankDrawingNameErrorMessageElement(rowNumber).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isEditDrawingInputBoxDisplayed(rowNumber): Promise<boolean> {
        return await this.getEditDrawingNameInputBoxElement(rowNumber).isDisplayed().then(() => {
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

    async dragAndDropFromTo(sourceRowNo, destinationRowNo): Promise<void> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.allReorderDrawingHandles.get(sourceRowNo));
        await browser.driver.actions().mouseMove(this.getReorderHandleForRow(sourceRowNo)).perform();
        await browser.driver.actions().dragAndDrop(this.getReorderHandleForRow(sourceRowNo), this.getReorderHandleForRow(destinationRowNo)).mouseUp().perform();
    }

    async clearSearchDrawingFilterInputBox(): Promise<void> {
        const enteredText = await this.searchBox.getAttribute('value');
        for (let i = 0; i < enteredText.length; i++) {
            await this.searchBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async isContinueWithoutDrawingsLinkDisplayed(): Promise<boolean> {
        return await this.continueWithoutDrawingsLink.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    async getContinueWithoutDrawingsLinkText(): Promise<string> {
        return await this.continueWithoutDrawingsLink.getText();
    }

    async clickBackToEstimatesLink(estimateName:string, waitForLoad = true): Promise<void> {
        const secondaryNavigationPage = new SecondaryNavigationPage();
        await secondaryNavigationPage.clickEstimateLink(estimateName);
    }

    async clickDrawingName(rowNumber): Promise<void> {
        await this.getDrawingNameElement(rowNumber).click();
        await browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async clickEditDrawingButton(rowNumber): Promise<void> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getEditDrawingButtonElement(rowNumber));
        await browser.actions().mouseMove(this.getEditDrawingButtonElement(rowNumber)).perform();
        await this.getEditDrawingButtonElement(rowNumber).click();
        const editDrawingInputBoxDisplayed = await this.isEditDrawingInputBoxDisplayed(rowNumber);
        if(editDrawingInputBoxDisplayed === false){
            await this.getEditDrawingButtonElement(rowNumber).click();
        }
        await browserWaitUntilVisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async clickDeleteDrawingButton(rowNumber): Promise<void> {
        await this.getDeleteDrawingButtonElement(rowNumber).click();
    }

    async clearDrawingNameUsingBackSpaces(rowNumber): Promise<void> {
        await this.getEditDrawingNameInputBoxElement(rowNumber).click();
        const enteredText = await this.getDrawingNameInputBoxText(rowNumber);

        for (let i = 0; i < enteredText.length; i++) {
            await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async renameDrawing(rowNumber, newDrawingName): Promise<void> {
        await this.clickEditDrawingButton(rowNumber);
        await this.clearDrawingNameInEditDrawingBox(rowNumber);
        await this.enterNewDrawingName(rowNumber, newDrawingName);
        // await this.getEditDrawingButtonElement(rowNumber).click().then(() => {
        //     this.clearDrawingNameInEditDrawingBox(rowNumber);
        //     this.editDrawingInput.sendKeys(newDrawingName + protractor.Key.ENTER)
        // });
        await browserWaitUntilInvisibilityOf(this.editDrawingInput, 120000);
    }

    async clearDrawingNameInEditDrawingBox(rowNumber): Promise<void> {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.CONTROL + "a" + protractor.Key.DELETE);
    }

    async enterNewDrawingName(rowNumber, newDrawingName): Promise<void> {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(newDrawingName);
    }

    async commitEditUsingEnterKey(rowNumber): Promise<void> {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ENTER);
        await browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async cancelEditUsingEscapeKey(rowNumber): Promise<void> {
        await this.getEditDrawingNameInputBoxElement(rowNumber).sendKeys(protractor.Key.ESCAPE);
        await browserWaitUntilInvisibilityOf(this.getEditDrawingNameInputBoxElement(rowNumber), 10000);
    }

    async getDrawingUploadedText(rowNumber): Promise<string> {
        return await this.getDrawingUploadedDateElement(rowNumber).getText();
    }

    async clearSearchBox(): Promise<void> {
        await this.clearSearchBoxIcon.click();
    }

    async enterTextInSearchBox(text, sendEnterKey: boolean = false): Promise<void> {
        await this.searchBox.click();

        if (sendEnterKey) {
            await this.searchBox.sendKeys(text + protractor.Key.ENTER);
        } else {
            await this.searchBox.sendKeys(text);
        }
    }

    async getAllDrawingNames() {
        const uploadedDrawingNames = [];
        const noOfDrawings = await this.allDrawingNames.count();
        for(let i=0; i<=noOfDrawings-1; i++){
            await browser.executeScript("arguments[0].scrollIntoView()", this.allDrawingNames.get(i));
            await browser.actions().mouseMove(await this.allDrawingNames.get(i)).perform();
            const drawingName = await this.allDrawingNames.get(i).getText();
            uploadedDrawingNames.push(drawingName);
        }
        return uploadedDrawingNames;
    }

    async getNumberOfDrawingsInTheList(): Promise<number> {
        return await this.allDrawings.count();
    }

    async isDrawingDisplayed(rowNumber: number): Promise<boolean> {
        return await this.getDrawingRowElement(rowNumber).isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    async getDisplayedDrawingsNumber(): Promise<number> {
        const noOfDrawings = await this.getNumberOfDrawingsInTheList();
        let noOfDrawingsDisplayed = 0;
        for (let i = 0; i <= noOfDrawings - 1; i++) {
            const drawingIsDisplayed = await this.isDrawingDisplayed(i);
            if (drawingIsDisplayed === true) {
                noOfDrawingsDisplayed = noOfDrawingsDisplayed + 1;
            }
        }
        return noOfDrawingsDisplayed;
    }

    async clickSelectSystemButton(): Promise<void> {
        const systemsPage = new SystemsPage();
        await this.selectSystemsLink.click();
        await browserWaitUntilElementIsClickable(systemsPage.addSystemButton, 120000);
    }

    async clickNextScheduleItemsButton(): Promise<void> {
        const scheduleItemsPage = new ScheduleItemsPage();

        await this.selectScheduledItemsButton.click();
        await browserWaitUntilElementIsClickable(scheduleItemsPage.selectSystemsButton, 120000);
    }

    async clickDrawingThumbnail(rowNumber): Promise<void> {
        //await browser.actions().mouseMove(this.drawingList);
        await this.getPreviewImageExpandIcon(rowNumber).click();
    }

    async uploadSingleFile(drawingName: string, numberOfpages = 1, retryCount = 1): Promise<void> {
        const drawingsCountBeforeUpload = await this.allUploadedDrawings.count();
        const drawingFilePath = path.resolve(__dirname, pathToDrawings + this.ensureFileExtension(drawingName));
        await this.uploadSelectedFilesInput.clear();
        await this.uploadSelectedFilesInput.sendKeys(drawingFilePath);

        await browser.executeScript('window.scrollTo(0,10000);');
        
        const uploaded = await browserWaitUntilExpression(
            async () => (await this.allDrawingRows.count()) === drawingsCountBeforeUpload + numberOfpages
            , 60000
        );

        if (!uploaded && retryCount > 0) {
            await this.uploadSingleFile(drawingName, numberOfpages, --retryCount);
        }
    }

    async uploadMultipleFiles(...fileNames): Promise<void> {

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

    async deleteDrawing(rowNumber): Promise<void> {
        const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

        await browser.executeScript('window.scrollTo(0,100000);')
        await this.getDeleteDrawingButtonElement(rowNumber).click();
        await browserWaitUntilVisibilityOf(deleteDrawingPopUpPage.deleteDrawingPopUp, 10000);
        await deleteDrawingPopUpPage.clickDeleteDrawing();
    }

    async deleteAllDrawings(): Promise<void> {
        const drawingCount = await this.getNumberOfDrawingsInTheList() - 1;
        for (let i = drawingCount; i >= 0; i--) {
            await this.deleteDrawing(i);
        }
    }

    async getNextButtonText(): Promise<string> {
        switch (browser.params.login.region) {
            case 'UK':
            case 'CH':
                return await this.nextTakeoffButton.getText();
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        return await this.nextTakeoffButton.getText();
                    case 'Mechanical':
                        return await this.nextSystemsButton.getText();
                }
        }
    }

}

