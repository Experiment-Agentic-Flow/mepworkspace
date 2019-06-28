import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutDirectLaborPage {   

    
    

    // titles
    descriptionTitle = element.all(by.css('[class="dx-template-wrapper"]')).get(0); 
    foremanTitleTextBox = element.all(by.css('[data-test-field="description"]')).get(0);
    editForemanTitleTextBox = element.all(by.css('[class="dx-texteditor-input"]')).get(3);
    journeymanTitle = element.all(by.css('[data-test-field="description"]')).get(1);
    apprenticeTitle = element.all(by.css('[data-test-field="description"]')).get(2);
    centerGrid = element(by.css('[class="center-grid"]'));
      
    // links
    blendedRateLink = element(by.css('[class="col-3 rate-section-title"]'));

    // buttons
    useBlendedRateOnPopupButton = element.all(by.id('btnSwitch')).get(0);
    useLineItemCrewRateOnPopupButton = element.all(by.id('btnSwitch')).get(1);
    useLineItemCrewRateCancelOnPopupButton = element.all(by.id('btnCancel')).get(1);

    // Direct Labor Blended Rate text boxes
    blendedRateCostTextBox = element.all(by.css('[class="dx-texteditor-input"]')).get(0);
    
    // Direct Labor Foreman text boxes
    foremanQuantityTextBox = element.all(by.css('[class="editable-cell"]')).get(1);
    foremanCostTextBox = element.all(by.css('[class="editable-cell"]')).get(2);
    

    
    static timeout = 5000;



    public returnDescriptionTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.descriptionTitle);

        return this.descriptionTitle.getText();

    };

    public returnForemanTitleTextBoxName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);

        return this.foremanTitleTextBox.getText();

    };

    public returnJourneymanTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanTitle);

        return this.journeymanTitle.getText();

    };

    public returnApprenticeTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.apprenticeTitle);

        return this.apprenticeTitle.getText();
        
    };

    public clickBlendedRateLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateLink);

        this.blendedRateLink.click();

    };

    public clickUseBlendedRateOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useBlendedRateOnPopupButton);

        this.useBlendedRateOnPopupButton.click();

    };

    public enterValueInBlendedRateCostTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        //this.blendedRateCostTextBox.clear();

        // .clear() causes an error since this is a pre-formatted cell and clearing it removes 
        // the format. Performing a .click() solves this because it highlights all data and it is  
        // deleted when you do a .sendkeys()
        this.blendedRateCostTextBox.click();

        this.blendedRateCostTextBox.sendKeys(value);

        this.blendedRateCostTextBox.sendKeys(protractor.Key.TAB);
        
    };

    public enterTabInBlendedRateCostTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);
        
        this.blendedRateCostTextBox.sendKeys(protractor.Key.TAB);

    };

    public returnValueInBlendedRateCostTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        return this.blendedRateCostTextBox.getAttribute('value');

    };

    public enterValueInForemanQuantityTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        browser.actions()
            .doubleClick(this.foremanQuantityTextBox)
            .sendKeys(value)
            .perform();

    };

    public clickForemanCostTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);

        this.foremanCostTextBox.click();

    };

    public returnValueInForemanQuantityTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        return this.foremanQuantityTextBox.getText();

    };

    public clickCenterGrid(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.centerGrid);

        this.centerGrid.click();
        
    };

    public clickUseLineItemCrewRateOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateOnPopupButton);

        this.useLineItemCrewRateOnPopupButton.click();

    };

    public clickUseLineItemCrewRateCancelOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateCancelOnPopupButton);

        this.useLineItemCrewRateCancelOnPopupButton.click();

    };

    public clickForemanTitleTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);
        
        this.foremanTitleTextBox.click();

    };

    public enterValueInEditForemanTitleTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.editForemanTitleTextBox);

        // the foremanTitleTextBox element is different and only displays the value
        // and this one is needed to actualy edit the Foreman field
        this.editForemanTitleTextBox.clear();
        this.editForemanTitleTextBox.sendKeys(value);

    };

    public enterTabInEditForemanTitleTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.editForemanTitleTextBox);
        
        this.editForemanTitleTextBox.sendKeys(protractor.Key.TAB);

    };
 
}; // end CloseoutDirectLaborPage