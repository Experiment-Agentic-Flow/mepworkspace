import { browser, by, protractor, ElementFinder } from 'protractor';
import { CreateEstimatePopUpPage } from '../../../common_e2e_files/pages/estimates/create-estimate-pop-up.page';
import { browserWaitUntilVisibilityOf } from '../../../common_e2e_files/utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../../../common_e2e_files/pages/ui-common/honeycomb-index.page';
import { BusyIndicatorPage } from '../../../common_e2e_files/pages/ui-common/busy-indicator.page';

export class EstimatesPage {
    createYourFirstEstimateButton = browser.element(by.id('btnCreateEstimate'));
    createEstimateButton = browser.element(by.id('estimate-create-button'));
    estimateFilterBox = browser.element(by.id('estimate-filter-box'));
    estimateFilterInput = this.estimateFilterBox.element(by.className('dx-texteditor-input'));    
    dropDownMenuLink = browser.element(by.id('dropdownMenuLink'));
    dropDownMenuPopup = browser.element(by.css('[aria-labelledby="dropdownMenuLink"]'));
    deleteEstimateButton = browser.element(by.css('[data-test="estimate-delete"]'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    yesButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text', 'Yes'));
    selectedEstimateName = browser.element.all(by.css('[data-test="selected-estimate-name"]'));
       
    getAllEstimateNameElements() : any {return browser.element.all(by.css('[data-test="estimate-name"]'))};
    getEstimateCardElement(estimateName) : ElementFinder { return browser.element(by.css('[data-test="estimate-name:'+estimateName+'"]'));}
    getDropDownMenuLinkElement(estimateName) : any { return this.getEstimateCardElement(estimateName).element(by.id('dropdownMenuLink'))}
    getDeleteEstimateButtonElement(estimateName) : any { return this.getEstimateCardElement(estimateName).element(by.css('[data-test="estimate-delete"]'))}
    getImageElementDisplayedOnEstimateCard(estimateName) : any { return this.getEstimateCardElement(estimateName).element(by.css('img'))}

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
        this.getDropDownMenuLinkElement(estimateName).click();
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

    async clickOnEstimate(estimateName) {
        await browser.refresh();
        const indexPage = new HoneycombIndexPage();
        const until = protractor.ExpectedConditions;

        await this.getEstimateCardElement(estimateName).click();

        const urlIsDrawings = until.urlIs(browser.baseUrl + '/drawings');
        const urlIsTakeoff = until.urlIs(browser.baseUrl + '/takeoff');
        await browser.wait(until.or(urlIsDrawings, urlIsTakeoff), 50000);
        await browser.sleep(5000);
        
        const selectedEstimateName = await indexPage.getSelectedEstimateName();
        await browser.wait(() => selectedEstimateName === estimateName, 5000);
    }

    clickCreateYourFirstEstimateButton(): any {
        const createEstimatePage = new CreateEstimatePopUpPage();

        this.createYourFirstEstimateButton.click();
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }

    clickCreateEstimateButton(): any {
        const createEstimatePage = new CreateEstimatePopUpPage();
        this.createEstimateButton.click();
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup, 1000);
    }
}