import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutIndirectLaborPage {   

    
    
    // Description    
    generalFormenDescription = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="description"]'));
    projectManagerDescription = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="description"]'));
    estimatorDescription = element(by.css('[aria-rowindex="3"]')).element(by.css('[data-test-field="description"]'));
    newAddIndirectLaborDescription = element(by.css('[aria-rowindex="4"]')).element(by.css('[data-test-field="description"]'));

    // Buttons
    addIndirectLaborButton = element(by.id('btnAddLabor'));
    deleteEstimatorTrashCan = element.all(by.id('deleteIndirectLaborImage')).get(2);
    
    // space off to the right of grid
    spaceOffToTheRightOfGrid = element(by.css('[class="col py-2"]'));

    // Hours
    generalForemanHours = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="hours"]'));
    projectManagerHours = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="hours"]'));
    estimatorHours = element(by.css('[aria-rowindex="3"]')).element(by.css('[data-test-field="hours"]'));

    // Totals
    totalIndirectLaborHours = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));


    
    static timeout = 5000;



    public returnGeneralFormenDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalFormenDescription);

        return this.generalFormenDescription.getText();

    };

    public returnProjectManagerDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerDescription);

        return this.projectManagerDescription.getText();

    };

    public returnEstimatorDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return this.estimatorDescription.getText();

    };

    public clickAddIndirectLaborButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.addIndirectLaborButton);

        this.addIndirectLaborButton.click();
        
    };

    public clickSpaceOffToTheRightOfGrid(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.spaceOffToTheRightOfGrid);

        this.spaceOffToTheRightOfGrid.click();

    };

    public returnNewAddIndirectLaborDescription(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.newAddIndirectLaborDescription);

        return this.newAddIndirectLaborDescription.getText();

    };

    public clickDeleteEstimatorTrashCan(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.deleteEstimatorTrashCan);

        this.deleteEstimatorTrashCan.click();

    };

    public returnIsEstimatorDescriptionPresent(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return this.estimatorDescription.isPresent();

    };

    public enterValueInEstimatorDescription(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        browser.actions()
            .doubleClick(this.estimatorDescription)
            .sendKeys(value)
            .perform();

    };

    public enterValueInGeneralForemanHours(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalForemanHours);

        browser.actions()
            .doubleClick(this.generalForemanHours)
            .sendKeys(value)
            .perform();

    };
 
    public enterValueInProjectManagerHours(value): any {
        
        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerHours);

        browser.actions()
            .doubleClick(this.projectManagerHours)
            .sendKeys(value)
            .perform();

    };
    
    public enterValueInEstimatorHours(value): any {
        
        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorHours);

        browser.actions()
            .doubleClick(this.estimatorHours)
            .sendKeys(value)
            .perform();

    };

    public returnTotalIndirectLaborHours(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.totalIndirectLaborHours);

        return this.totalIndirectLaborHours.getText();

    };

}; // end CloseoutIndirectLaborPage