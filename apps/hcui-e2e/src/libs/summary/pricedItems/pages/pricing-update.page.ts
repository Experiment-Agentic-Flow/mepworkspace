import { browser, by, promise, WebElement } from 'protractor';
import { PricedItemsPage, PricedItemsGridColumns } from './priced-items.page';
import { element } from '@angular/core/src/render3';

export class PricingUpdatePage {
    pricingUpdateInfoBox = browser.element(by.css('[data-test="price-update-information"]'));
    hideDetailsHeaderLink = browser.element(by.css('[data-test="hide-details"]'));
    showDetailsHeaderLink = browser.element(by.css('[data-test="show-details"]'));
    updatePricesButton = browser.element(by.css('[data-test="update-prices"]'))
    pricingUpdateInfoBoxBody = this.pricingUpdateInfoBox.element(by.className('info-box-body'));
    pricingUpdateHeader = browser.element(by.css('[data-test="header-text"]'));
    priceUpdateSuccessMessage = browser.element(by.css('[data-test="price-update-success"]'));

    isLinkOrElementDisplayed(linkOrElement) {
        return linkOrElement.isDisplayed().then(()=>{
            return true;
        }, () => {
            return false;
        })
    }

    isLinkOrButtonClickable(linkOrButton) {
        return linkOrButton.click().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
}