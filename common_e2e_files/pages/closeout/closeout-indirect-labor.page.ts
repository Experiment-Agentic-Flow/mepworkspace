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



    public async returnGeneralFormenDescription(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalFormenDescription);

        return await this.generalFormenDescription.getText();

    };

    public async returnProjectManagerDescription(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerDescription);

        return await this.projectManagerDescription.getText();

    };

    public async returnEstimatorDescription(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return await this.estimatorDescription.getText();

    };

    public async clickAddIndirectLaborButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.addIndirectLaborButton);

        await this.addIndirectLaborButton.click();
        
    };

    public async clickSpaceOffToTheRightOfGrid(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.spaceOffToTheRightOfGrid);

        await this.spaceOffToTheRightOfGrid.click();

    };

    public async returnNewAddIndirectLaborDescription(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.newAddIndirectLaborDescription);

        return await this.newAddIndirectLaborDescription.getText();

    };

    public async clickDeleteEstimatorTrashCan(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.deleteEstimatorTrashCan);

        await this.deleteEstimatorTrashCan.click();

    };

    public async returnIsEstimatorDescriptionPresent(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return await this.estimatorDescription.isPresent();

    };

    public async enterValueInEstimatorDescription(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        await browser.actions()
            .doubleClick(this.estimatorDescription)
            .sendKeys(value)
            .perform();

    };

    public async enterValueInGeneralForemanHours(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalForemanHours);

        await browser.actions()
            .doubleClick(this.generalForemanHours)
            .sendKeys(value)
            .perform();

    };
 
    public async enterValueInProjectManagerHours(value): Promise<any> {
        
        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerHours);

        await browser.actions()
            .doubleClick(this.projectManagerHours)
            .sendKeys(value)
            .perform();

    };
    
    public async enterValueInEstimatorHours(value): Promise<any> {
        
        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorHours);

        await browser.actions()
            .doubleClick(this.estimatorHours)
            .sendKeys(value)
            .perform();

    };

    public async returnTotalIndirectLaborHours(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.totalIndirectLaborHours);

        return await this.totalIndirectLaborHours.getText();

    };

}; // end CloseoutIndirectLaborPage