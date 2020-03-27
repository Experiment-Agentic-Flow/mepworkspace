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
        
        await this.helperForCreatingEstimate(estimateName);

    };

    private async helperForCreatingEstimate(estimateName): Promise<any> {

        const createEstimatePage = new CreateEstimatePage();
        
        await createEstimatePage.enterNameInEstimateNameTextbox(estimateName);

        await createEstimatePage.enterEstimateIdInEstimateIDTextbox(estimateName);

        await createEstimatePage.clickUsCustomaryUnitsRadioButton();

        await createEstimatePage.clickCreateEstimateButtonOnPopup();

    };

    public async createEstimate(): Promise<any> {
      
        const createEstimatePage = new CreateEstimatePage();

        await createEstimatePage.clickCreateEstimateButton();

        await this.helperForCreatingEstimate(EstimateHelper.estimateName);

    };

    public async verifyCreateEstimate(): Promise<any> {

        const headerPage =  new HeaderPage();

        let result = await headerPage.getEstimateName();

        return result;

    };

    private async sharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();
        const menuPage = new MenuPage();

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName;

        await this.createEstimate();

        await menuPage.clickBackToEstimatesLink();

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);
        
        await allEstimatesPage.clickElipsisIcon();

    };

    public async deleteEstimate(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();

        await this.sharedStepsForDuplicateDeleteEditEstimate();

        await allEstimatesPage.clickDeleteButton();

        await allEstimatesPage.clickAreYouSureDeleteButton();

    };

    private async filterEstimateAndReturnCount(estimateName): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateName);

        let result = await allEstimatesPage.returnCountOfAllDrawingNames();

        return result;

    };

    public async verifyDeleteEstimate(): Promise<any> {

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName;

        let result = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return result;        

    };

    public async editEstimate(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();
        const createEstimatePage = new CreateEstimatePage();

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        await this.sharedStepsForDuplicateDeleteEditEstimate();

        await allEstimatesPage.clickEditButton();  
        
        await createEstimatePage.enterNameInEstimateNameTextbox(estimateNameUsedInTest);

        await createEstimatePage.clickCreateEstimateButtonOnPopup();

    };

    public async verifyEditEstimate(): Promise<any> {

        // need the captial E EstimateHelper to use the static variable estimateName
        const estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        let result = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return result;

    };

    public async deleteAllAuotmationEstimates(): Promise<any> {

        const allEstimatesPage = new AllEstimatesPage();
   
        const estimateNameUsedInTest = 'Automation Estimate';

        await allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);

        const allEstimatesNamesFound = await allEstimatesPage.returnAllDrawingNames();
        for (let i = 0; i < allEstimatesNamesFound.length; i++) {

            await allEstimatesPage.clickElipsisIcon();

            await allEstimatesPage.clickDeleteButton();

            await allEstimatesPage.clickAreYouSureDeleteButton();

        };

    };

    public async verifyDeleteAllAuotmationEstimates(): Promise<any> {

        const estimateNameUsedInTest = 'Automation Estimate';

        let result = await this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return result;

    };

    public async findUserName(): Promise<any> {

        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();

    };

    public async verifyFindUserName(): Promise<any> {

        const headerPage = new HeaderPage();

        let result = await headerPage.getUserName();

        return result;

    };

    public async findCompanyName(): Promise<any> {

        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();

    };

    public async verifyCompanyName(): Promise<any> {

        const headerPage = new HeaderPage();

        let result = await headerPage.getCompanyName();

        return result;

    };
 
}; // end EstimateHelper