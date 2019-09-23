import {browser, by, element, $, $$} from 'protractor/built'; 
import { BrowserWaitHelper } from '../../../common_e2e_files/utils/browserWaitHelper.util';
import { CreateEstimatePage } from '../../../common_e2e_files/pages/estimates/createEstimate.page';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
import { AllEstimatesPage } from '../../../common_e2e_files/pages/estimates/allEstimates.page';
import { MenuPage } from '../../../common_e2e_files/pages/ui-common/menu.page';


 
export class EstimateHelper {

    

    static todaysDateTime = new Date();
    static jobNameUsedForTests = 'Automation Estimate';
    static estimateName = EstimateHelper.jobNameUsedForTests + ': ' + EstimateHelper.todaysDateTime.toLocaleString();
    
    
    
    public async createFirstEstimate(): Promise<any> {

        //let createEstimatePage = await new CreateEstimatePage();
        const createEstimatePage = new CreateEstimatePage();

        let todaysDateTime2 = await new Date();
        let jobNameUsedForTests = 'Automation First Estimate';
        let estimateName = await jobNameUsedForTests + ' : ' + await todaysDateTime2.toLocaleString();

        await createEstimatePage.clickCreateYourFirstEstimatePageButton();
        
        await this.helperForCreatingEstimate(estimateName);

    };

    private async helperForCreatingEstimate(estimateName): Promise<any> {

        //let createEstimatePage = await new CreateEstimatePage();
        const createEstimatePage = new CreateEstimatePage();
        
        await createEstimatePage.enterNameInEstimateNameTextbox(estimateName);

        await createEstimatePage.enterEstimateIdInEstimateIDTextbox(estimateName);        
        
        //createEstimatePage.clickBidDateTimeCalendarIcon();

        //createEstimatePage.clickTodayButton();

        //createEstimatePage.clickDoneButton();        

        await createEstimatePage.clickUsCustomaryUnitsRadioButton();

        await createEstimatePage.clickCreateEstimateButtonOnPopup();

    };

    public async createEstimate(): Promise<any> {

        //let createEstimatePage = await new CreateEstimatePage();       
        const createEstimatePage = new CreateEstimatePage();

        await createEstimatePage.clickCreateEstimateButton();

        await this.helperForCreatingEstimate(EstimateHelper.estimateName);

    };

    public async verifyCreateEstimate(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage =  new HeaderPage();

        return await headerPage.getEstimateName();

    };

    private async sharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {

        //let allEstimatesPage = await new AllEstimatesPage();
        const allEstimatesPage = new AllEstimatesPage();
        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();

        // need the captial E EstimateHelper to use the static variable estimateName
        //let estimateNameUsedInTest = await EstimateHelper.estimateName;
        const estimateNameUsedInTest = EstimateHelper.estimateName;

        await this.createEstimate();

        await menuPage.clickBackToEstimatesLink();

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);
        
        await allEstimatesPage.clickElipsisIcon();        

    };

    public async deleteEstimate(): Promise<any> {

        //let allEstimatesPage = await new AllEstimatesPage();
        const allEstimatesPage = new AllEstimatesPage();

        await this.sharedStepsForDuplicateDeleteEditEstimate();

        await allEstimatesPage.clickDeleteButton();
        
        await browser.sleep(1000);

        await allEstimatesPage.clickAreYouSureDeleteButton();
        
        //await browser.sleep(5000);

    };

    private async filterEstimateAndReturnCount(estimateName): Promise<any> {

        //let allEstimatesPage = await new AllEstimatesPage();
        const allEstimatesPage = new AllEstimatesPage();

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateName);

        let countOfAllDrawingNames = await allEstimatesPage.returnCountOfAllDrawingNames();

        return await countOfAllDrawingNames;

    };

    public async verifyDeleteEstimate(): Promise<any> {

        // need the captial E EstimateHelper to use the static variable estimateName
        //let estimateNameUsedInTest = await EstimateHelper.estimateName;
        const estimateNameUsedInTest = EstimateHelper.estimateName;

        let countOfAllDrawingNames = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return await countOfAllDrawingNames;        

    };

    public async editEstimate(): Promise<any> {

        //let allEstimatesPage = await new AllEstimatesPage();
        const allEstimatesPage = new AllEstimatesPage();
        //let createEstimatePage = await new CreateEstimatePage();
        const createEstimatePage = new CreateEstimatePage();

        // need the captial E EstimateHelper to use the static variable estimateName
        //let estimateNameUsedInTest = await EstimateHelper.estimateName + ' Edited Name';
        const estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        await this.sharedStepsForDuplicateDeleteEditEstimate();

        await allEstimatesPage.clickEditButton();        
        
        await createEstimatePage.enterNameInEstimateNameTextbox(estimateNameUsedInTest);

        await createEstimatePage.clickCreateEstimateButtonOnPopup();

    };

    public async verifyEditEstimate(): Promise<any> {

        // need the captial E EstimateHelper to use the static variable estimateName
        //let estimateNameUsedInTest = await EstimateHelper.estimateName + ' Edited Name';
        const estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        let countOfAllDrawingNames = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return await countOfAllDrawingNames;

    };

    public async deleteAllAuotmationEstimates(): Promise<any> {

        //let allEstimatesPage = await new AllEstimatesPage();
        const allEstimatesPage = new AllEstimatesPage();

        //let estimateNameUsedInTest = 'Automation Estimate';     
        const estimateNameUsedInTest = 'Automation Estimate';

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);

        browser.sleep(10000);

        await allEstimatesPage.allDrawingNames.count().then(function(count) {
            
            // loop through all and delete        
            for(let i = 0; i < count; i++) {
                allEstimatesPage.clickElipsisIcon();
                browser.sleep(10000);
                allEstimatesPage.clickDeleteButton();
                browser.sleep(10000);
                allEstimatesPage.clickAreYouSureDeleteButton();
                browser.sleep(10000);
            };

        });

    };

    public async verifyDeleteAllAuotmationEstimates(): Promise<any> {

        //let estimateNameUsedInTest = 'Automation Estimate';
        const estimateNameUsedInTest = 'Automation Estimate';

        let countOfAllDrawingNames = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return await countOfAllDrawingNames;

    };

    public async findUserName(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();

    };

    public async verifyFindUserName(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();

        return await headerPage.getUserName();

    };

    public async findCompanyName(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();

    };

    public async verifyCompanyName(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();

        return await headerPage.getCompanyName();

    };

 
}; // end EstimateHelper