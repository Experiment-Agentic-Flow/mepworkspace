import { browser, by, protractor, ElementFinder, ExpectedConditions } from 'protractor';
import { CreateEstimatePopUpPage } from '../pages/create-estimate-pop-up.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';

export class EstimatesPage {
    static pageUrl = browser.baseUrl + '/estimates';

    createYourFirstEstimateButton = browser.element(by.id('btnCreateEstimate'));
    createEstimateButton = browser.element(by.id('estimate-create-button'));
    private estimateFilterBox = browser.element(by.id('estimate-filter-box'));
    private estimateFilterInput = this.estimateFilterBox.element(by.className('dx-texteditor-input'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    deleteButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.css('.modal-delete-button'));
    selectedEstimateName = browser.element(by.id('estimate-name-header')).element(by.css('[data-test="selected-estimate-name"]'));
    labourUnitsDropDown = browser.element(by.css(".dx-selectbox"));
    measurementUnitsRadioButtons = browser.element(by.css(".dx-radiogroup"));
    estimateStatus = browser.element(by.id("edit-status"));
    estimateStatusDraft = browser.element.all(by.css(".statusdropdown .dropdown-item")).get(0);
    estimateStatusPending = browser.element.all(by.css(".statusdropdown .dropdown-item")).get(1);
    estimateStatusLost = browser.element.all(by.css(".statusdropdown .dropdown-item")).get(2);
    estimateStatusWon = browser.element.all(by.css(".statusdropdown .dropdown-item")).get(3);
    estimateTransferButton = browser.element(by.css(".transfer-button"));
    estimateDontTransferButton = browser.element(by.css(".no-transfer-button"));
    estimateTransferPopUpMessage = browser.element(by.css(".transfer-message"));
    estimateTransferPopUpTitle = browser.element(by.css(".title-popup"));
    finalPricingNotification = browser.element(by.id('final-pricing-notification'));
    linkFinalPricing = browser.element(by.id('closeout-link'));
    mcaaTokenExpired = browser.element(by.id('mcaaTokenExpired'));
    mcaaErrorMessageLink = browser.element(by.id('mcaa-link'));

    getAllEstimateNameElements() { return browser.element.all(by.css('[data-test="estimate-name"]')) };
    getEstimateCardElement(estimateName): ElementFinder { return browser.element(by.css('[data-test="estimate-name:' + estimateName + '"]')); }
    getEstimateMenuLinkElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.id('dropdownMenuLink')) }
    getDeleteEstimateButtonElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('[data-test="estimate-delete"]')) }
    getEditEstimateButtonElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.id('editEstimateKebabMenu')) }
    getDuplicateEstimateButtonElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.id('copyEstimateKebabMenu')) }
    getImageElementDisplayedOnEstimateCard(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('img')) }
    getEstimateStatusLinkElement(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('.fa-caret-down')) }
    getEstimateStatusValue(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('.status-value')).getText() }
    getEstimateStatusValueTransferred(estimateName) { return this.getEstimateCardElement(estimateName).element(by.css('.status-value-transferred')).getText() }

    private async hasPageLoaded() {
        const ec = browser.ExpectedConditions;
        await browser.wait(ec.or(
            ec.visibilityOf(this.createYourFirstEstimateButton),
            ec.visibilityOf(this.createEstimateButton)
        ), 20000)
    }

    async navigate(): Promise<void> {
        await browser.get(EstimatesPage.pageUrl);
        await this.hasPageLoaded();
    }

    async isSelectedEstimateNameDisplayed(): Promise<boolean> {
        return this.selectedEstimateName.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isEstimateStatusDisplayed(): Promise<boolean> {
        return this.estimateStatus.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isEstimateTransferPopUpDisplayed(): Promise<boolean> {
        return this.estimateTransferPopUpMessage.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickEstimateTransferButton(): Promise<void> {
        await browserWaitUntilVisibilityOf(this.estimateTransferPopUpTitle, 1000);
        await this.estimateTransferButton.click();
    }

    async clickEstimateDontTransferButton(): Promise<void> {
        await browserWaitUntilVisibilityOf(this.estimateTransferPopUpTitle, 1000);
        await this.estimateDontTransferButton.click();
    }

    async clickEstimateStatusOptions(estimateName): Promise<void> {
        await this.getEstimateStatusLinkElement(estimateName).click();
    }

    async setEstimateStatusOptions(estimateStatus): Promise<void> {
        switch (estimateStatus) {
            case 'Submitted':
                await this.estimateStatusPending.click();
                break;
            case 'Pending':
                await this.estimateStatusPending.click();
                break;
            case 'Lost':
                await this.estimateStatusLost.click();
                break;
            case 'Won':
                await this.estimateStatusWon.click();
                break;
            default:
                await this.estimateStatusDraft.click();
        }
    }

    async isConstructionHelmetDisplayed(estimateName): Promise<boolean> {
        const imageUrl = await this.getImageElementDisplayedOnEstimateCard(estimateName).getAttribute('src');
        if (imageUrl === browser.baseUrl + "/assets/images/jobImage.png") return true;
        else return false;
    }

    async getImageUrlOnEstimateCard(estimateName): Promise<string> {
        return await this.getImageElementDisplayedOnEstimateCard(estimateName).getAttribute('src');
    }

    private async isEstimateCardDisplayed(estimateCard: ElementFinder): Promise<boolean> {
        return await estimateCard.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async getDisplayedEstimateNames(): Promise<string[]> {
        const displayedEstimatesNames = [];
        const estimateNames = await this.getAllEstimateNameElements().getText();
        for (let i = 0; i < estimateNames.length; i++) {
            const estimateCard = await this.getEstimateCardElement(estimateNames[i]);
            const estimateCardIsDisplayed = await this.isEstimateCardDisplayed(estimateCard);
            if (estimateCardIsDisplayed) {
                displayedEstimatesNames.push(estimateNames[i]);
            }
        }
        return displayedEstimatesNames;
    }

    async getDisplayedEstimateCount(): Promise<number> {
        const displayedEstimates = await this.getDisplayedEstimateNames();
        return displayedEstimates.length;
    }

    async clickEstimateMenuLink(estimateName): Promise<void> {
        await this.getEstimateMenuLinkElement(estimateName).click();
    }

    async clickEditEstimate(estimateName): Promise<void> {
        await this.getEditEstimateButtonElement(estimateName).click();
    }

    async clickDuplicateEstimate(estimateName): Promise<void> {
        await this.getDuplicateEstimateButtonElement(estimateName).click();
    }

    async inputTextInEstimateSearchBox(searchText, sendEnterKey: boolean = false): Promise<void> {
        await this.estimateFilterInput.click();
        if (sendEnterKey) {
            await this.estimateFilterInput.sendKeys(searchText + protractor.Key.ENTER);
        }
        else {
            await this.estimateFilterInput.sendKeys(searchText);
        }
    }

    async sendBackspaceInEstimateNameSearchBox(): Promise<void> {
        const enteredSearchText = await this.estimateFilterInput.getAttribute('value');
        for (let i = 0; i < enteredSearchText.length; i++) {
            await this.estimateFilterInput.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async clickOnEstimate(estimateName): Promise<void> {
        const takeoffPage = new TakeoffPage();
        const ticksheetPage = new TicksheetPage();

        await this.getEstimateCardElement(estimateName).click();

        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.elementToBeClickable(takeoffPage.setScaleButton),
            ExpectedConditions.elementToBeClickable(ticksheetPage.nextSummaryButton)), 120000);
    }

    async clickCreateYourFirstEstimateButton(): Promise<void> {
        const createEstimatePage = new CreateEstimatePopUpPage();
        await this.createYourFirstEstimateButton.click();

        await browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }

    async clickCreateEstimateButton(): Promise<void> {
        const createEstimatePage = new CreateEstimatePopUpPage();
        await this.createEstimateButton.click();

        await browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }

    async isLabourUnitsDisplayed(): Promise<boolean> {
        return await this.labourUnitsDropDown.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isMeasurementUnitsDisplayed(): Promise<boolean> {
        return await this.measurementUnitsRadioButtons.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isEstimateDisplayed(estimateName): Promise<boolean> {
        const estimates = [];
        const allEstimateNames = await this.getAllEstimateNameElements();
        const noOfEstimates = allEstimateNames.length;
        for (let estimateNamesIndex = 0; estimateNamesIndex < noOfEstimates; estimateNamesIndex++) {
            const estName = await this.getAllEstimateNameElements().get(estimateNamesIndex).getText();
            estimates.push(estName);
        }
        return estimates.includes(estimateName) === true ? true : false;
    }

    async getEstimateTransferPopupText(): Promise<string> {
        return await this.estimateTransferPopUpMessage.getText();
    }

    async getFinalPricingNotificationText(): Promise<string> {
        return await this.finalPricingNotification.getText();
    }

    async clickFinalPricingLink(): Promise<void> {
        await this.linkFinalPricing.click();
    }

    async openDuplicateEstimatePopUp(estimateName) {
        const estimatesPage = new EstimatesPage();
        const createEstimatePage = new CreateEstimatePopUpPage();

        await estimatesPage.clickEstimateMenuLink(estimateName);
        await estimatesPage.getDuplicateEstimateButtonElement(estimateName).click();
        await browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 120000);
    }

    async tokenExpiredErrorMessage(): Promise<string> {
        return await this.mcaaTokenExpired.getText();
    }

    async clickMcaaErrorMessageLink(): Promise<void> {
        await browser.wait(
            ExpectedConditions.elementToBeClickable(this.mcaaErrorMessageLink));
        await this.mcaaErrorMessageLink.click();
    }
}