import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutDirectLaborPage {   

    
    

    // titles
    descriptionTitle = element.all(by.css('[class="dx-template-wrapper"]')).get(0); 
    foremanTitle = element.all(by.css('[data-test-field="description"]')).get(0);
    journeymanTitle = element.all(by.css('[data-test-field="description"]')).get(1);
    apprenticeTitle = element.all(by.css('[data-test-field="description"]')).get(2);
    centerGrid = element(by.css('[class="center-grid"]'));

    // links
    blendedRateLink = element(by.css('[class="col-3 rate-section-title"]'));

    // buttons
    useBlendedRateOnPopupButton = element.all(by.id('btnSwitch')).get(0);
    useLineItemCrewRateOnPopupButton = element.all(by.id('btnSwitch')).get(1);

    // Direct Labor Blended Rate text boxes
    blendedRateCostTextBox = element(by.css('[class="dx-texteditor-input"]'));

    // Direct Labor Foreman text boxes
    foremanQuantityTextBox = element.all(by.css('[class="editable-cell"]')).get(1);
    foremanCostTextBox = element.all(by.css('[class="editable-cell"]')).get(2);
    

    
    static timeout = 5000;



    public returnDescriptionTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.descriptionTitle);

        return this.descriptionTitle.getText();

    };

    public returnForemanTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitle);

        return this.foremanTitle.getText();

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

        this.blendedRateCostTextBox.clear();

        this.blendedRateCostTextBox.sendKeys(value);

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
 
}; // end CloseoutDirectLaborPage