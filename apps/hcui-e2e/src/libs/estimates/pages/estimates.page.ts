import { browser, by, protractor, ElementFinder, ExpectedConditions } from 'protractor';
import { CreateEstimatePopUpPage } from '../pages/create-estimate-pop-up.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';

export class EstimatesPage {
    static pageUrl = browser.baseUrl + '/estimates';

    createYourFirstEstimateButton = browser.element(by.id('btnCreateEstimate'));
    createEstimateButton = browser.element(by.id('estimate-create-button'));
    estimateFilterBox = browser.element(by.id('estimate-filter-box'));
    estimateFilterInput = this.estimateFilterBox.element(by.className('dx-texteditor-input'));
    dropDownMenuLink = browser.element(by.id('dropdownMenuLink'));
    dropDownMenuPopup = browser.element(by.css('[aria-labelledby="dropdownMenuLink"]'));
    deleteEstimateButton = browser.element(by.css('[data-test="estimate-delete"]'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    deleteButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text', 'Delete'));
    selectedEstimateName = browser.element.all(by.css('[data-test="selected-estimate-name"]'));
    labourUnitsDropDown = browser.element(by.css(".dx-selectbox"));

    getAllEstimateNameElements() { return browser.element.all(by.css('[data-test="estimate-name"]')) };
    getEstimateCardElement(estimateName): ElementFinder { return browser.element(by.css('[data-test="estimate-name:' + estimateName + '"]')); }
    getEstimateMenuLinkElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.id('dropdownMenuLink')) }
    getDeleteEstimateButtonElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('[data-test="estimate-delete"]')) }
    getEditEstimateButtonElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.id('editEstimateKebabMenu')) }
    getImageElementDisplayedOnEstimateCard(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('img')) }

    async navigate() {
        await browser.get(EstimatesPage.pageUrl);
        await this.hasPageLoaded();
    }

    async hasPageLoaded() {
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.visibilityOf(this.createYourFirstEstimateButton),
            ec.visibilityOf(this.createEstimateButton)
        ), 20000)
    }

    isSelectedEstimateNameDisplayed() {
        this.selectedEstimateName.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    isConstructionHelmetDisplayed(estimateName) {
        return this.getImageElementDisplayedOnEstimateCard(estimateName).getAttribute('src').then((imageUrl) => {
            if (imageUrl === browser.baseUrl + "/assets/images/jobImage.png") return true;
            else return false;
        })
    }

    getImageUrlOnEstimateCard(estimateName) {
        return this.getImageElementDisplayedOnEstimateCard(estimateName).getAttribute('src');
    }

    async getDisplayedEstimateNames() {

        // Without wait for angular enabled we will get a stale reference error. This is because
        // we get all the name elements which may immediately be redrawn as the tile thumbnail is 
        // downloaded and then call getText on that stale element.
        const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
        await browser.waitForAngularEnabled(true);

        const displayedEstimatesNames = [];
        const estimateNames = await this.getAllEstimateNameElements().getText();
        for (let i = 0; i < estimateNames.length; i++) {
            const estimateCard = await this.getEstimateCardElement(estimateNames[i]);
            if (await estimateCard.isDisplayed().then(() => true, () => false).catch(() => false)) {
                displayedEstimatesNames.push(estimateNames[i]);
            }
        }

        await browser.waitForAngularEnabled(isWaitForAngularEnabled);

        return displayedEstimatesNames;
    }

    async getDisplayedEstimateCount() {
        return (await this.getDisplayedEstimateNames()).length;
    }

    async clickEstimateMenuLink(estimateName) {
        await this.getEstimateMenuLinkElement(estimateName).click();
    }

    async inputTextInEstimateSearchBox(searchText, sendEnterKey: boolean = false) {
        await this.estimateFilterInput.click();
        if (sendEnterKey) {
            await this.estimateFilterInput.sendKeys(searchText + protractor.Key.ENTER);
        }
        else {
            await this.estimateFilterInput.sendKeys(searchText);
        }
    }

    async sendBackspaceInEstimateNameSearchBox() {
        const enteredSearchText = await this.estimateFilterInput.getAttribute('value');
        for (let i = 0; i < enteredSearchText.length; i++) {
            await this.estimateFilterInput.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async clickOnEstimate(estimateName, waitForLoad = true) {
        const takeoffPage = new TakeoffPage();
        const ticksheetPage = new TicksheetPage();

        await this.getEstimateCardElement(estimateName).click();

        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.elementToBeClickable(takeoffPage.setScaleButton),
            ExpectedConditions.elementToBeClickable(ticksheetPage.nextSummaryButton)), 120000);
    }

    async clickCreateYourFirstEstimateButton() {
        const createEstimatePage = new CreateEstimatePopUpPage();
        this.createYourFirstEstimateButton.click();

        return browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }

    async clickCreateEstimateButton() {
        const createEstimatePage = new CreateEstimatePopUpPage();
        this.createEstimateButton.click();

        return browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }

    async isLabourUnitsDisplayed() {
        return await this.labourUnitsDropDown.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }
}