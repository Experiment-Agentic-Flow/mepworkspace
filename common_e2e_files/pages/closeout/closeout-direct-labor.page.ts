import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutDirectLaborPage {   

    
    

    // titles
    descriptionTitle = element.all(by.css('[class="dx-template-wrapper"]')).get(0); 
    foremanTitle = element.all(by.css('[data-test-field="description"]')).get(0);
    journeymanTitle = element.all(by.css('[data-test-field="description"]')).get(1);
    apprenticeTitle = element.all(by.css('[data-test-field="description"]')).get(2);
        
    

    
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
 
}; // end CloseoutDirectLaborPage