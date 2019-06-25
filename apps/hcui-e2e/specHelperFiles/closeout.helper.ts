import { browser, by, element, $, $$ } from 'protractor/built'; 
import { MenuPage } from '../../../common_e2e_files/pages/ui-common/menu.page';
import { CloseoutPage } from '../../../common_e2e_files/pages/closeout/closeout.page';
import { CloseoutDirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-direct-labor.page';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
import { SummaryPage } from '../../../common_e2e_files/pages/summary/summary.page';




 
export class CloseoutHelper {

    public closeoutLabor(): any {

        let menuPage = new MenuPage();

        menuPage.clickCloseoutLink();

    };
    
    public verifyCloseoutLabor(): any {

        let closeoutPage = new CloseoutPage();

        let result = [];

        result[0] = closeoutPage.returnLaborTabName();

        result[1] = closeoutPage.returnRentalEquipmentTabName();

        result[2] = closeoutPage.returnGeneralExpensesTabName();

        result[3] = closeoutPage.returnSubContractorsTabName();

        result[4] = closeoutPage.returnFinalPricingTabName();

        result[5] = closeoutPage.returnDirectLaborTitleName();

        result[6] = closeoutPage.returnBreakdownFactoringTitleName();

        result[7] = closeoutPage.returnIndirectLaborTitleName();

        return result;

    };

    public closeoutLaborDirectLabor(): any {
        
        let closeoutPage = new CloseoutPage();

        closeoutPage.clickDirectLaborStartButton();

    };

    public verifyCloseoutLaborDirectLabor(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = [];

        result[0] = closeoutDirectLaborPage.returnDescriptionTitleName();

        result[1] = closeoutDirectLaborPage.returnForemanTitleName();

        result[2] = closeoutDirectLaborPage.returnJourneymanTitleName();

        result[3] = closeoutDirectLaborPage.returnApprenticeTitleName();

        return result;

    };

    public closeoutLaborDirectLaborBlendedRateSwitchUse(): any {

        let menuPage = new MenuPage();
        let headerPage = new HeaderPage();
        let closeoutPage = new CloseoutPage();
        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        menuPage.clickTakeoffLink();

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        closeoutPage.clickDirectLaborStartButton();

        closeoutDirectLaborPage.clickBlendedRateLink();

        closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        let value = 123;
        closeoutDirectLaborPage.enterValueInBlendedRateCostTextBox(value);

    };

    public verifyCloseoutLaborDirectLaborBlendedRateSwitchUse(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnValueInBlendedRateCostTextBox();

        return result;

    };

    private sharedStepsForCloseoutDirectLaborCrewRate(): any {

        let menuPage = new MenuPage();
        let summaryPage = new SummaryPage();
        let closeoutPage = new CloseoutPage();        

        menuPage.clickSummaryLink();

        summaryPage.clickNextCloseoutButton();

        closeoutPage.clickDirectLaborStartButton();

    };

    public closeoutLaborDirectLaborCrewRateDefaultOption(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        this.sharedStepsForCloseoutDirectLaborCrewRate();        

        let value = '123';
        closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        closeoutDirectLaborPage.clickForemanCostTextBox();

    };

    public verifyCloseoutLaborDirectLaborCrewRateDefaultOption(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnValueInForemanQuantityTextBox();

        return result;
    };

    public closeoutLaborDirectLaborCrewRateSwitchUse(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        this.sharedStepsForCloseoutDirectLaborCrewRate();

        closeoutDirectLaborPage.clickBlendedRateLink();

        closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        closeoutDirectLaborPage.clickCenterGrid();

        closeoutDirectLaborPage.clickUseLineItemCrewRateOnPopupButton();

        let value = '123';
        closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        closeoutDirectLaborPage.clickForemanCostTextBox();

    };

    public verifyCloseoutLaborDirectLaborCrewRateSwitchUse(): any {        

        let result = this.verifyCloseoutLaborDirectLaborCrewRateDefaultOption();

        return result;

    };

    public closeoutLaborDirectLaborCrewRateSwitchCancel(): any {

        let menuPage = new MenuPage();
        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        let closeoutPage = new CloseoutPage();

        menuPage.clickSystemsLink();

        menuPage.clickCloseoutLink();

        closeoutPage.clickDirectLaborStartButton();

        closeoutDirectLaborPage.clickBlendedRateLink();

        closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        let value = '123';
        closeoutDirectLaborPage.enterValueInBlendedRateCostTextBox(value);

        // have to tab out of the Cost field so that the script can click on the Center Grid
        // otherwise its not enabled and therefore not clickable
        closeoutDirectLaborPage.enterTabInInBlendedRateCostTextBox();

        closeoutDirectLaborPage.clickCenterGrid();

        closeoutDirectLaborPage.clickUseLineItemCrewRateCancelOnPopupButton();

    };

    public verifyCloseoutLaborDirectLaborCrewRateSwitchCancel(): any {        

        let result = this.verifyCloseoutLaborDirectLaborBlendedRateSwitchUse();

        return result;

    };

}; // end CloseoutHelper