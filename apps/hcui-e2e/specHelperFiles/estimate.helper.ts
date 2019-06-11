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
    
    
    
    public createFirstEstimate(): any {

        let createEstimatePage = new CreateEstimatePage();

        let todaysDateTime2 = new Date();
        let jobNameUsedForTests = 'Automation First Estimate';
        let estimateName = jobNameUsedForTests + ' : ' + todaysDateTime2.toLocaleString();

        createEstimatePage.clickCreateYourFirstEstimatePageButton();
        
        this.helperForCreatingEstimate(estimateName);

    };

    private helperForCreatingEstimate(estimateName): any {

        let createEstimatePage = new CreateEstimatePage();
        
        createEstimatePage.enterNameInEstimateNameTextbox(estimateName);

        createEstimatePage.enterEstimateIdInEstimateIDTextbox(estimateName);        
        
        //createEstimatePage.clickBidDateTimeCalendarIcon();

        //createEstimatePage.clickTodayButton();

        //createEstimatePage.clickDoneButton();        

        createEstimatePage.clickUsCustomaryUnitsRadioButton();

        createEstimatePage.clickCreateEstimateButtonOnPopup();

    };

    public createEstimate(): any {

        let createEstimatePage = new CreateEstimatePage();       

        createEstimatePage.clickCreateEstimateButton();

        this.helperForCreatingEstimate(EstimateHelper.estimateName);

    };

    public verifyCreateEstimate(): any {

        let headerPage = new HeaderPage();

        return headerPage.getEstimateName();

    };

    private sharedStepsForDuplicateDeleteEditEstimate(): any {

        let allEstimatesPage = new AllEstimatesPage();
        let menuPage = new MenuPage();

        // need the captial E EstimateHelper to use the static variable estimateName
        let estimateNameUsedInTest = EstimateHelper.estimateName;

        this.createEstimate();

        menuPage.clickBackToEstimatesLink();

        allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);
        
        allEstimatesPage.clickElipsisIcon();

    };

    public deleteEstimate(): any {

        let allEstimatesPage = new AllEstimatesPage();
        let menuPage = new MenuPage();

        this.sharedStepsForDuplicateDeleteEditEstimate();

        allEstimatesPage.clickDeleteButton();

        allEstimatesPage.clickAreYouSureDeleteButton();

    };

    private filterEstimateAndReturnCount(estimateName): any {

        let allEstimatesPage = new AllEstimatesPage();        

        allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateName);

        let countOfAllDrawingNames = allEstimatesPage.returnCountOfAllDrawingNames();

        return countOfAllDrawingNames;

    };

    public verifyDeleteEstimate(): any {

        // need the captial E EstimateHelper to use the static variable estimateName
        let estimateNameUsedInTest = EstimateHelper.estimateName;

        let countOfAllDrawingNames = this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return countOfAllDrawingNames;        

    };

    public editEstimate(): any {

        let allEstimatesPage = new AllEstimatesPage();
        let createEstimatePage = new CreateEstimatePage();

        // need the captial E EstimateHelper to use the static variable estimateName
        let estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        this.sharedStepsForDuplicateDeleteEditEstimate();

        allEstimatesPage.clickEditButton();        
        
        createEstimatePage.enterNameInEstimateNameTextbox(estimateNameUsedInTest);

        createEstimatePage.clickCreateEstimateButtonOnPopup();

    };

    public verifyEditEstimate(): any {

        // need the captial E EstimateHelper to use the static variable estimateName
        let estimateNameUsedInTest = EstimateHelper.estimateName + ' Edited Name';

        let countOfAllDrawingNames = this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return countOfAllDrawingNames;

    };

    public deleteAllAuotmationEstimates(): any {

        let allEstimatesPage = new AllEstimatesPage();

        let estimateNameUsedInTest = 'Automation Estimate';     

        allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateNameUsedInTest);

        allEstimatesPage.allDrawingNames.count().then(function(count) {
            
            // loop through all and delete        
            for(let i = 0; i < count; i++) {
                allEstimatesPage.clickElipsisIcon();
                allEstimatesPage.clickDeleteButton();
                allEstimatesPage.clickAreYouSureDeleteButton();                
            };

        });

    };

    public verifyDeleteAllAuotmationEstimates(): any {

        let estimateNameUsedInTest = 'Automation Estimate';

        let countOfAllDrawingNames = this.filterEstimateAndReturnCount(estimateNameUsedInTest);

        return countOfAllDrawingNames;

    };

    public findUserName(): any {

        let headerPage = new HeaderPage();

        headerPage.clickUserSettings();

    };

    public verifyFindUserName(): any {

        let headerPage = new HeaderPage();

        return headerPage.getUserName();

    };

    public findCompanyName(): any {

        let headerPage = new HeaderPage();

        headerPage.clickUserSettings();

    };

    public verifyCompanyName(): any {

        let headerPage = new HeaderPage();

        return headerPage.getCompanyName();

    };

 
}; // end EstimateHelper