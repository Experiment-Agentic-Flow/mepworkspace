import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutIndirectLaborPage {   

    
    
    // Description    
    generalFormenDescription = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="description"]'));
    projectManagerDescription = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="description"]'));
    estimatorDescription = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="1"]')).element(by.css('[data-test-field="description"]'));
    estimatorDescription2 = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="1"]')).element(by.css('[class="dx-texteditor-input"]'));
    newAddIndirectLaborDescription = element(by.css('[aria-rowindex="4"]')).element(by.css('[data-test-field="description"]'));

    // Buttons
    addIndirectLaborButton = element(by.id('btnAddLabor'));
    deleteEstimatorTrashCan = element.all(by.id('deleteIndirectLaborImage')).get(2);
    
    // space off to the right of grid
    spaceOffToTheRightOfGrid = element(by.css('[class="col py-2"]'));

    // Hours
    generalForemanHours = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="hours"]'));
    generalForemanHours2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));
    
    projectManagerHours = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="hours"]'));
    projectManagerHours2 = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));
    
    estimatorHours = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="hours"]'));
    estimatorHours2 = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));

    // Totals
    totalIndirectLaborHours = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));


    
    static timeout = 5000;



    public async returnGeneralFormenDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalFormenDescription);

        let result = await this.generalFormenDescription.getText();

        return result;

    };

    public async returnProjectManagerDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerDescription);

        let result = await this.projectManagerDescription.getText();

        return result;

    };

    public async returnEstimatorDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        let result = await this.estimatorDescription.getText();

        return result;

    };

    public async clickAddIndirectLaborButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.addIndirectLaborButton);

        await this.addIndirectLaborButton.click();
        
    };

    public async clickSpaceOffToTheRightOfGrid(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.spaceOffToTheRightOfGrid);

        await this.spaceOffToTheRightOfGrid.click();

    };

    public async returnNewAddIndirectLaborDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.newAddIndirectLaborDescription);

        let result = await this.newAddIndirectLaborDescription.getText();

        return result;

    };

    public async clickDeleteEstimatorTrashCan(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.deleteEstimatorTrashCan);

        await this.deleteEstimatorTrashCan.click();

    };

    public async returnIsEstimatorDescriptionPresent(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        let result = await this.estimatorDescription.isPresent();

        return result;

    };

    public async enterValueInEstimatorDescription(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        this.estimatorDescription.click();

        this.estimatorDescription2.sendKeys(value);

    };

    public async enterValueInGeneralForemanHours(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalForemanHours);

        await this.generalForemanHours.click();

        await this.clickSpaceOffToTheRightOfGrid();

        await this.generalForemanHours.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalForemanHours2);

        await this.generalForemanHours2.sendKeys(value);

    };
 
    public async enterValueInProjectManagerHours(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerHours);

        await this.projectManagerHours.click();

        await this.clickSpaceOffToTheRightOfGrid();

        await this.projectManagerHours.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerHours2);

        await this.projectManagerHours2.sendKeys(value);

    };
    
    public async enterValueInEstimatorHours(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorHours);

        await this.estimatorHours.click();

        await this.clickSpaceOffToTheRightOfGrid();

        await this.estimatorHours.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorHours2);

        await this.estimatorHours2.sendKeys(value);

    };

    public async returnTotalIndirectLaborHours(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.totalIndirectLaborHours);

        let result = await this.totalIndirectLaborHours.getText();

        return result;

    };

}; // end CloseoutIndirectLaborPage