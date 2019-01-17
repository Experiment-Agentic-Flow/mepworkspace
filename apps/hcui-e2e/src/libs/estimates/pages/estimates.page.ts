import { browser, by, protractor } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';

export class EstimatesPage {
    createYourFirstEstimateButton = browser.element(by.id('btnCreateEstimate'));
    createEstimateButton = browser.element(by.id('estimate-create-button'));
    searchBox = browser.element(by.id('estimate-filter-box')).element(by.className('dx-texteditor-input'));
    deleteEstimateButton = browser.element(by.css('[data-test="estimate-delete-button"]'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
    estimateName = browser.element(by.css('[data-test="estimate-name"]'));

    enterEstimateNameInSearchBox(estimateName): any {
        this.searchBox.click();
        this.searchBox.sendKeys(estimateName + protractor.Key.ENTER);
        browserWaitUntilVisibilityOf(browser.element(by.cssContainingText("h5", '' + estimateName)), 250000);
    }

    clickOnEstimate(estimateName): any {
        const indexPage = new HoneycombIndexPage();
        const until = protractor.ExpectedConditions;

        browser.element(by.cssContainingText("h5", '' + estimateName)).click();

        const urlIsDrawings = until.urlIs(browser.baseUrl + '/drawings');
        const urlIsBlankDrawings = until.urlIs(browser.baseUrl + '/drawings#_');
        const urlIsTakeoff = until.urlIs(browser.baseUrl + '/takeoff');
        browser.wait(until.or(urlIsDrawings, urlIsBlankDrawings, urlIsTakeoff), 5000);
        
        indexPage.getSelectedEstimateName().then((selectedEstimateName)=>{
            browser.wait(()=>{
                if(selectedEstimateName === estimateName) return true;
                else return false;
            },5000)
        })
    }

    getNumberOfEstimates(estimateName): any {
        return browser.element.all(by.cssContainingText("h5", '' + estimateName)).count();
    }

    clickCreateYourFirstEstimateButton(): any {
        const createEstimatePage = new CreateEstimatePage();

        this.createYourFirstEstimateButton.click();
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }

    clickCreateEstimateButton(): any {
        const createEstimatePage = new CreateEstimatePage();
        this.createEstimateButton.click();
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }
}