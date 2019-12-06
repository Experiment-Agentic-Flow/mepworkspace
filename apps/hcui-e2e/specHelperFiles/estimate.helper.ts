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

        const createEstimatePage = new CreateEstimatePage();

        let todaysDateTime2 = await new Date();
        let jobNameUsedForTests = 'Automation First Estimate';
        let estimateName = await jobNameUsedForTests + ' : ' + await todaysDateTime2.toLocaleString();

        await createEstimatePage.clickCreateYourFirstEstimatePageButton();
        await browser.sleep(5000);
        
        await this.helperForCreatingEstimate(estimateName);
        await browser.sleep(5000);

    };

    private async helperForCreatingEstimate(estimateName): Promise<any> {

        const createEstimatePage = new CreateEstimatePage();
        
        await createEstimatePage.enterNameInEstimateNameTextbox(estimateName);
        //await browser.sleep(5000);

        await createEstimatePage.enterEstimateIdInEstimateIDTextbox(estimateName);
        //await browser.sleep(5000);             

        await createEstimatePage.clickUsCustomaryUnitsRadioButton();
        //await browser.sleep(5000);

        await createEstimatePage.clickCreateEstimateButtonOnPopup();
        //await browser.sleep(5000);

    };

    public async createEstimate(): Promise<any> {
      
        const createEstimatePage = new CreateEstimatePage();

        await createEstimatePage.clickCreateEstimateButton();
        //await browser.sleep(5000);

        await this.helperForCreatingEstimate(EstimateHelper.estimateName);
        //await browser.sleep(5000);

    };

    public async verifyCreateEstimate(): Promise<any> {

        const headerPage =  new HeaderPage();

        return await headerPage.getEstimateName();

    };

    private async sharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();
        const menuPage = new MenuPage();

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName;

        await this.createEstimate();
        await browser.sleep(5000);

        await menuPage.clickBackToEstimatesLink();
        await browser.sleep(200000);

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);
        await browser.sleep(5000);
        
        await allEstimatesPage.clickElipsisIcon();
        await browser.sleep(5000);

    };

    public async deleteEstimate(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();

        await this.sharedStepsForDuplicateDeleteEditEstimate();
        await browser.sleep(5000);

        await allEstimatesPage.clickDeleteButton();
        await browser.sleep(5000);

        await allEstimatesPage.clickAreYouSureDeleteButton();        
        await browser.sleep(5000);

    };

    private async filterEstimateAndReturnCount(estimateName): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateName);
        await browser.sleep(5000);

        let countOfAllDrawingNames = await allEstimatesPage.returnCountOfAllDrawingNames();
        await browser.sleep(5000);

        return await countOfAllDrawingNames;

    };

    public async verifyDeleteEstimate(): Promise<any> {

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName;

        let countOfAllDrawingNames = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return await countOfAllDrawingNames;        

    };

    public async editEstimate(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();
        const createEstimatePage = new CreateEstimatePage();

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        await this.sharedStepsForDuplicateDeleteEditEstimate();
        await browser.sleep(5000);

        await allEstimatesPage.clickEditButton();  
        await browser.sleep(5000);      
        
        await createEstimatePage.enterNameInEstimateNameTextbox(estimateNameUsedInTest);
        await browser.sleep(5000);

        await createEstimatePage.clickCreateEstimateButtonOnPopup();
        await browser.sleep(5000);

    };

    public async verifyEditEstimate(): Promise<any> {

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        let countOfAllDrawingNames = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return await countOfAllDrawingNames;

    };

    public async deleteAllAuotmationEstimates(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();
   
        const estimateNameUsedInTest = 'Automation Estimate';

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);
        browser.sleep(5000);

        const allEstimatesNamesFound = await allEstimatesPage.returnAllDrawingNames();
        for (let i = 0; i < allEstimatesNamesFound.length; i++) {

            await allEstimatesPage.clickElipsisIcon();
            await browser.sleep(10000);

            await allEstimatesPage.clickDeleteButton();
            await browser.sleep(5000);

            await allEstimatesPage.clickAreYouSureDeleteButton();
            await browser.sleep(5000);

        };

    };

    public async verifyDeleteAllAuotmationEstimates(): Promise<any> {

        const estimateNameUsedInTest = 'Automation Estimate';

        let countOfAllDrawingNames = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return await countOfAllDrawingNames;

    };

    public async findUserName(): Promise<any> {

        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();
        await browser.sleep(5000);

    };

    public async verifyFindUserName(): Promise<any> {

        const headerPage = new HeaderPage();

        return await headerPage.getUserName();

    };

    public async findCompanyName(): Promise<any> {

        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();
        await browser.sleep(5000);

    };

    public async verifyCompanyName(): Promise<any> {

        const headerPage = new HeaderPage();

        return await headerPage.getCompanyName();

    };
 
}; // end EstimateHelper