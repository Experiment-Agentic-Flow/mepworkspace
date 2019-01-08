import { browser, by, protractor } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { HoneycombIndexPage } from '../../authenticate/pages/honeycomb-index.page';

export class EstimatesPage {
    createYourFirstEstimateButton = browser.element(by.id('btnCreateEstimate'));
    createEstimateButton = browser.element(by.id('estimate-create-button'));
    //searchBox = browser.element(by.xpath('//input[@class="dx-texteditor-input"][@role="textbox"]'));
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
        browser.element(by.cssContainingText("h5", '' + estimateName)).click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 1000);
        indexPage.getSelectedEstimateName().then((selectedEstimateName)=>{
            browser.wait(()=>{
                if(selectedEstimateName === estimateName) return true;
                else return false;
            },2000)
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