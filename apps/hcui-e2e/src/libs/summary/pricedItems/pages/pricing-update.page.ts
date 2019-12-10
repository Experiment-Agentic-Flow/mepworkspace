import { browser, by, promise, WebElement } from 'protractor';
import { PricedItemsPage, PricedItemsGridColumns } from './priced-items.page';

export class PricingUpdatePage {
    pricingUpdateInfoBox = browser.element(by.css('[data-test="price-update-information"]'));
    hideDetailsHeaderLink = browser.element(by.css('[data-test="hide-details"]'));
    showDetailsHeaderLink = browser.element(by.css('[data-test="show-details"]'));
    updatePricesButton = browser.element(by.css('[data-test="update-prices"]'))
    pricingUpdateInfoBoxBody = this.pricingUpdateInfoBox.element(by.className('info-box-body'));
    pricingUpdateHeader = browser.element(by.css('[data-test="header-text"]'));
    priceUpdateSuccessMessage = browser.element(by.css('[data-test="price-update-success"]'));

    async isLinkOrElementDisplayed(linkOrElement): Promise<boolean> {
        return await linkOrElement.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isLinkOrButtonClickable(linkOrButton): Promise<boolean> {
        return await linkOrButton.click().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isPricingUpdateInfoBoxDisplayed(): Promise<boolean> {
        return await this.pricingUpdateInfoBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isPricingUpdateHeaderDisplayed(): Promise<boolean> {
        return await this.pricingUpdateHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async getPricingUpdateHeaderText(): Promise<string> {
        return await this.pricingUpdateHeader.getText()
    }

    async clickShowDetailsLink(): Promise<void> {
        await this.showDetailsHeaderLink.click();
    }

    async clickHideDetailsLink(): Promise<void> {
        await this.hideDetailsHeaderLink.click();
    }

    async getPricingUpdateDetails(): Promise<string> {
        return await this.pricingUpdateInfoBoxBody.getText()
    }

    async clickUpdatePricesButton(): Promise<void>{
        await this.updatePricesButton.click();
    }
    
    
}