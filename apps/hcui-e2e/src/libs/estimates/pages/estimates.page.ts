import{browser, by, protractor} from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util'

export class EstimatesPage{
    createYourFirstEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Create your first estimate')); 
    createEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Create estimate'));
    searchBox = browser.element(by.xpath('//input[@class="dx-texteditor-input"][@role="textbox"]'));
    deleteEstimateButton = browser.element(by.xpath('//div[@class="hoverButtons"]')).element(by.xpath('//dx-button[@hint="Delete"]'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text','Yes'));    

    enterEstimateNameInSearchBox(estimateName) : any {
        this.searchBox.click();        
        this.searchBox.sendKeys(estimateName + protractor.Key.ENTER); 
        browserWaitUntilVisibilityOf(browser.element(by.cssContainingText("h5", '' + estimateName)), 250000);       
    }

    clickOnSerachedEstimate(estimateName): any {
        browser.element(by.cssContainingText("h5",''+estimateName)).click();
        browserWaitUntilUrlIs(browser.params.url+'/drawings',1000);
    }

    getNumberOfEstimates(estimateName) : any {
        return browser.element.all(by.cssContainingText("h5", '' + estimateName)).count();
    }

    clickCreateYourFirstEstimateButton () : any {
        const createEstimatePage = new CreateEstimatePage();

        this.createYourFirstEstimateButton.click();       
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,1000);    
    }

    clickCreateEstimateButton() : any {
        const createEstimatePage = new CreateEstimatePage();
        this.createEstimateButton.click();        
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,1000);    
    }
}