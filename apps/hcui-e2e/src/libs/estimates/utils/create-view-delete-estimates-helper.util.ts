import { browser } from 'protractor';
import { CreateEstimatePopUpPage, EstimateMeasurementUnits, EstimateLaborUnits, EstimateContentLanguage } from '../pages/create-estimate-pop-up.page';
import { EstimatesPage } from '../pages/estimates.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { navigateToEstimatesPage } from '../../common/utils/navigation-helper.util';
import { DuplicateEstimatePopUpPage, DeselectOptions } from '../pages/duplicate-estimate-pop-up.page';

export async function clickCreateEstimateOrCreateFirstEstimateButton() {
    const estimatesPage = new EstimatesPage();
    await navigateToEstimatesPage();
    await estimatesPage.createEstimateButton.isDisplayed().then(() => {
        return estimatesPage.clickCreateEstimateButton();
    }, () => {
        return estimatesPage.clickCreateYourFirstEstimateButton();
    });

    const createEstimatePage = new CreateEstimatePopUpPage();

    await browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 12000);
}

export async function createNewEstimates(estimateNames: string[], laborUnit: EstimateLaborUnits, measurmentUnit: EstimateMeasurementUnits) {
    for (let i = 0; i < estimateNames.length; i++) {
        await createNewEstimate(estimateNames[i], laborUnit, measurmentUnit);
    }
}

export async function createNewEstimate(estimateName: string, laborUnit: EstimateLaborUnits, measurmentUnit: EstimateMeasurementUnits) {
    // const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    // await browser.waitForAngularEnabled(false);

    const estimatesPage = new EstimatesPage();

    await navigateToEstimatesPage();
    await estimatesPage.createEstimateButton.isDisplayed().then(() => {
        return estimatesPage.clickCreateEstimateButton();
    }, () => {
        return estimatesPage.clickCreateYourFirstEstimateButton();
    });

    const createEstimatePage = new CreateEstimatePopUpPage();
    await createEstimatePage.enterEstimateName(estimateName);
    await createEstimatePage.enterEstimateId(estimateName);

    if (browser.params.login.region === "CH") {
        await createEstimatePage.selectContentLanguage(EstimateContentLanguage.German)
    }

    if (laborUnit !== EstimateLaborUnits.NoLaborUnitRequired) {
        await createEstimatePage.selectLaborUnit(laborUnit)
    }

    if (measurmentUnit !== EstimateMeasurementUnits.NoMeasurementUnitRequired) {
        await createEstimatePage.selectMeasurementUnit(measurmentUnit);
    }

    await createEstimatePage.saveEstimate();
    await browserWaitUntilInvisibilityOf(createEstimatePage.createEstimatePopup, 120000);

    //await browser.waitForAngularEnabled(isWaitForAngularEnabled);
    
    await browser.sleep(2500);
}

export async function editEstimate(estimateName) {
    const estimatesPage = new EstimatesPage();
    const createEstimatePage = new CreateEstimatePopUpPage();

    await estimatesPage.clickEstimateMenuLink(estimateName);
    await estimatesPage.getEditEstimateButtonElement(estimateName).click();
    await browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 120000);
}

export async function duplicateEstimate(estimateName: string, duplicateEstimateName: string, options: DeselectOptions[]) {
    const createEstimatePage = new CreateEstimatePopUpPage();
    const duplicateEstimatePopUpPage = new DuplicateEstimatePopUpPage();
    const estimatesPage = new EstimatesPage();

    await estimatesPage.openDuplicateEstimatePopUp(estimateName);
    await createEstimatePage.enterEstimateName(duplicateEstimateName);
    await createEstimatePage.enterEstimateId(duplicateEstimateName);
    for(let i=0; i<= options.length-1; i++){
        if (options[i] === DeselectOptions.All) {
            await duplicateEstimatePopUpPage.DeselectAllOptions();
        } if (options[i] !== DeselectOptions.All && options[i] !== DeselectOptions.None) {
            await duplicateEstimatePopUpPage.DeselectOption(options[i]);
        }
    }
    
    await createEstimatePage.duplicateEstimateButton.click();
    await browserWaitUntilInvisibilityOf(createEstimatePage.createEstimatePopup, 120000);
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
    // const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    // await browser.waitForAngularEnabled(true);

    const estimatesPage = new EstimatesPage();
    await estimatesPage.navigate();

    for (let i = 0; i <= estimateNames.length - 1; i++) {
        const estimateName = await estimateNames[i];
        await estimatesPage.clickEstimateMenuLink(estimateName);
        await estimatesPage.getDeleteEstimateButtonElement(estimateName).click();

        //await browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 2000);
        await browser.actions().mouseMove(estimatesPage.deleteButtonOnDeleteEstimateDialogue).perform();
        await estimatesPage.deleteButtonOnDeleteEstimateDialogue.click();
        //await browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 2000);
    }

    //await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}

export async function saveEditedEstimate(estimateName: string) {
    const createEstimatePage = new CreateEstimatePopUpPage();
    await createEstimatePage.enterEstimateName(estimateName);
    await createEstimatePage.enterEstimateId(estimateName);
    await createEstimatePage.saveEstimateAfterEdit(estimateName);
    await browserWaitUntilInvisibilityOf(createEstimatePage.createEstimatePopup, 120000);
}
