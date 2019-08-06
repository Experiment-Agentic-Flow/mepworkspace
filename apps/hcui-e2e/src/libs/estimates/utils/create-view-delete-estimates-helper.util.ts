import { browser } from 'protractor';
import { CreateEstimatePopUpPage } from '../pages/create-estimate-pop-up.page';
import { EstimatesPage } from '../pages/estimates.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export async function createNewEstimates(...estimateNames) {
    for(let i=0; i<  estimateNames.length; i++) {
        await createNewEstimate(estimateNames[i]);
    }
}

export async function createNewEstimate(estimateName) {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(false);
    
    const estimatesPage = new EstimatesPage();
    await estimatesPage.navigate();
    
    await estimatesPage.createEstimateButton.isDisplayed().then(() => {
        return estimatesPage.clickCreateEstimateButton();
    }, () => {
        return estimatesPage.clickCreateYourFirstEstimateButton();
    });
    
    const createEstimatePage = new CreateEstimatePopUpPage();
    await createEstimatePage.hasPageLoaded();
    await createEstimatePage.enterEstimateName(estimateName);
    await createEstimatePage.selectImperialUnit();
    await createEstimatePage.saveEstimate();

    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}

export async function deleteAllEstimates() {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(true);

    const estimatesPage = new EstimatesPage();
    await estimatesPage.navigate();

    const allEstimateNameElements = await estimatesPage.getAllEstimateNameElements();
    for (let i = 0; i < allEstimateNameElements.length; i++) {
        const estimateName = await allEstimateNameElements[i].getText();
        await estimatesPage.clickEstimateMenuLink(estimateName);
        await estimatesPage.getDeleteEstimateButtonElement(estimateName).click();

        await browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 2000);
        await browser.actions().mouseMove(estimatesPage.deleteButtonOnDeleteEstimateDialogue).perform();
        await estimatesPage.deleteButtonOnDeleteEstimateDialogue.click();
        await browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 2000);
    }

    await browserWaitUntilVisibilityOf(estimatesPage.createYourFirstEstimateButton, 5000);

    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}

export async function deleteEstimate(...estimateNames) {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(true);

    const estimatesPage = new EstimatesPage();
    await estimatesPage.navigate();

    for(let i = 0; i <= estimateNames.length -1; i++) {
        const estimateName = await estimateNames[i];
        await estimatesPage.clickEstimateMenuLink(estimateName);
        await estimatesPage.getDeleteEstimateButtonElement(estimateName).click();

        await browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 2000);
        await browser.actions().mouseMove(estimatesPage.deleteButtonOnDeleteEstimateDialogue).perform();
        await estimatesPage.deleteButtonOnDeleteEstimateDialogue.click();
        await browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 2000);
    }

    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}
