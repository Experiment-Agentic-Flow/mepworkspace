import { browser, by, protractor, ElementFinder, ElementArrayFinder } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { forEach } from '@angular/router/src/utils/collection';

export class EstimatesPage {
    createYourFirstEstimateButton = browser.element(by.id('btnCreateEstimate'));
    createEstimateButton = browser.element(by.id('estimate-create-button'));
    searchBox = browser.element(by.id('estimate-filter-box')).element(by.className('dx-texteditor-input'));
    dropDownMenuLink = browser.element(by.id('dropdownMenuLink'));
    dropDownMenuPopup = browser.element(by.css('[aria-labelledby="dropdownMenuLink"]'));
    deleteEstimateButton = browser.element(by.css('[data-test="estimate-delete"]'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
   
    getAllEstimateNameElements() : any {return browser.element.all(by.css('[data-test="estimate-name"]'))};
    getEstimateNameElement(estimateName): any { return browser.element(by.css('[data-test="estimate-name:'+estimateName+'"]'));}
    getAllMatchingEstimatesElement(estimateName) : any {return browser.element.all(by.css('[data-test="estimate-name:'+estimateName+'"]'));}
    getDropDownMenuLinkElement(estimateName) : any { return this.getEstimateNameElement(estimateName).element(by.id('dropdownMenuLink'))}
    getDeleteEstimateButtonElement(estimateName) : any { return this.getEstimateNameElement(estimateName).element(by.css('[data-test="estimate-delete"]'))}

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
        this.getDropDownMenuLinkElement(estimateName).click();
    }
    
    enterEstimateNameAndEnterKeyInSearchBox(estimateName): any {
        this.searchBox.click();
        this.searchBox.sendKeys(estimateName + protractor.Key.ENTER);
        browserWaitUntilVisibilityOf(this.getEstimateNameElement(estimateName),250000);
    }

    sendBackspaceInEstimateNameSearchBox(enteredText) : any {
        for(let i=0; i<enteredText.length; i++){
            this.searchBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    enterPartOfEstimateNameInSearchBox(partOfEstimateName) : any {
        this.searchBox.click();
        this.searchBox.sendKeys(partOfEstimateName);
    }

    clickOnEstimate(estimateName): any {
        const indexPage = new HoneycombIndexPage();
        const until = protractor.ExpectedConditions;

        this.getEstimateNameElement(estimateName).click();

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