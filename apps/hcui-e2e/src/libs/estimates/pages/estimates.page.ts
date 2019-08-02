import { browser, by, protractor, ElementFinder } from 'protractor';
import { CreateEstimatePopUpPage } from '../pages/create-estimate-pop-up.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';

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
       
    getAllEstimateNameElements() : any { return browser.element.all(by.css('[data-test="estimate-name"]'))};
    getEstimateCardElement(estimateName) : ElementFinder { return browser.element(by.css('[data-test="estimate-name:'+estimateName+'"]'));}
    getDropDownMenuLinkElement(estimateName) : any { return this.getEstimateCardElement(estimateName).element(by.id('dropdownMenuLink'))}
    getDeleteEstimateButtonElement(estimateName) : any { return this.getEstimateCardElement(estimateName).element(by.css('[data-test="estimate-delete"]'))}
    getImageElementDisplayedOnEstimateCard(estimateName) : any { return this.getEstimateCardElement(estimateName).element(by.css('img'))}

    async navigate() {
       await browser.get(EstimatesPage.pageUrl);
       await this.hasPageLoaded();
    }

    async hasPageLoaded() {
        const ec = browser.ExpectedConditions;
        await <any>browser.wait(ec.or(
            ec.visibilityOf(this.createYourFirstEstimateButton),
            ec.visibilityOf(this.createEstimateButton)
        ), 20000)
    }

    isBusyIndicatorDisplayedOnEstimatesPage() : any {
        const busyIndicatorPage = new BusyIndicatorPage();
        return busyIndicatorPage.isBusyIndicatorDisplayed();
    }
        
    isSelectedEstimateNameDisplayed() : any {
        this.selectedEstimateName.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    isConstructionHelmetDisplayed(estimateName) : any {
        return this.getImageElementDisplayedOnEstimateCard(estimateName).getAttribute('src').then((imageUrl)=>{
            if(imageUrl === browser.baseUrl + "/assets/images/jobImage.png") return true;
            else return false;
        })   
    }

    getImageUrlOnEstimateCard(estimateName) : any {
        return this.getImageElementDisplayedOnEstimateCard(estimateName).getAttribute('src');
    }

    getDisplayedEstimateNames() : any {
        const estimatesNames : string[] =[];
        return this.getAllEstimateNameElements().then((estimateNameElements)=>{
            estimateNameElements.forEach((estimate)=>{
                if(estimate.isDisplayed()){
                    estimate.getText().then((estimateName)=>{
                        estimatesNames.push(estimateName);
                    })
                }                
            })
            return estimatesNames;
        })        
    }

    getNumberOfDisplayedEstimates() : any {
        let numberOfDisplayedEstimates = 0;
        return this.getAllEstimateNameElements().then((allEstimateNames)=>{
            allEstimateNames.forEach((estimateName)=>{
                if(estimateName.isDisplayed()){
                    numberOfDisplayedEstimates= numberOfDisplayedEstimates+1;
                } 
            })
            return numberOfDisplayedEstimates;
        })
    }

    clickDropDownMenuLink(estimateName) : any {
        return this.getDropDownMenuLinkElement(estimateName).click();
    }

    inputTextInEstimateSearchBox(searchText, sendEnterKey: boolean = false) : any {
        this.estimateFilterInput.click();
        if(sendEnterKey) {
            this.estimateFilterInput.sendKeys(searchText + protractor.Key.ENTER);
            browserWaitUntilVisibilityOf(this.getEstimateCardElement(searchText),250000);
        }
        else {
            this.estimateFilterInput.sendKeys(searchText);
        }        
    }

    getEstimatesSearchBoxAttribute() : any {
        return this.estimateFilterInput.getAttribute('value');
    }

    sendBackspaceInEstimateNameSearchBox() : any {
        this.getEstimatesSearchBoxAttribute().then((enteredText)=>{
            for(let i=0; i<enteredText.length; i++){            
                this.estimateFilterInput.sendKeys(protractor.Key.BACK_SPACE);
            }
        })        
    }

    async clickOnEstimate(estimateName, waitForLoad = true) {
        const indexPage = new HoneycombIndexPage();
        
        await this.getEstimateCardElement(estimateName).click();
        
        const until = protractor.ExpectedConditions;
        if(waitForLoad) await browser.wait(until.presenceOf(indexPage.selectedEstimateName), 10000);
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
}